import { createHash } from 'crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  Asset,
  BASE_FEE,
  Horizon,
  Keypair,
  Operation,
  Transaction,
  TransactionBuilder,
} from 'stellar-sdk';
import {
  ENCRYPTION_SERVICE,
  IEncryptionService,
} from '../../../shared/crypto/interfaces/encryption-service.interface';
import {
  IPlayersRepository,
  PLAYERS_REPOSITORY,
} from '../../players/interfaces/players-repository.interface';
import {
  IStickersRepository,
  STICKERS_REPOSITORY,
} from '../../stickers/interfaces/stickers-repository.interface';
import {
  IWalletRepository,
  WALLET_REPOSITORY,
} from '../../wallet/interfaces/wallet-repository.interface';
import {
  IBlockchainService,
  PreparedExternalMint,
} from '../interfaces/blockchain-service.interface';
import { StickerNftMetadata } from '../interfaces/sticker-nft-metadata.interface';
import { StellarFriendbotProvider } from '../providers/stellar-friendbot.provider';
import { StellarNetworkProvider } from '../providers/stellar-network.provider';

@Injectable()
export class StellarBlockchainService implements IBlockchainService {
  private readonly logger = new Logger(StellarBlockchainService.name);
  private readonly server: Horizon.Server;

  constructor(
    @Inject(STICKERS_REPOSITORY)
    private readonly stickersRepository: IStickersRepository,
    @Inject(PLAYERS_REPOSITORY)
    private readonly playersRepository: IPlayersRepository,
    @Inject(WALLET_REPOSITORY)
    private readonly walletRepository: IWalletRepository,
    @Inject(ENCRYPTION_SERVICE)
    private readonly encryptionService: IEncryptionService,
    private readonly networkProvider: StellarNetworkProvider,
    private readonly friendbotProvider: StellarFriendbotProvider,
  ) {
    this.server = this.networkProvider.createServer();
  }

  async mintSticker(stickerId: string): Promise<string> {
    const sticker = await this.stickersRepository.findById(stickerId);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    if (sticker.tokenId) {
      throw new ConflictException('Sticker already minted');
    }

    const player = await this.playersRepository.findById(sticker.playerId);
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    const wallet = await this.walletRepository.findByUserId(sticker.ownerId);
    if (!wallet) {
      throw new NotFoundException('Owner wallet not found');
    }

    try {
      const issuerKeypair = this.getRequiredKeypair(
        'STELLAR_ISSUER_SECRET',
        process.env.STELLAR_ISSUER_SECRET,
      );
      const distributionKeypair = this.getRequiredKeypair(
        'STELLAR_DISTRIBUTION_SECRET',
        process.env.STELLAR_DISTRIBUTION_SECRET,
      );
      if (!wallet.secretKey) {
        throw new BadRequestException(
          'Connected wallets must sign mint transactions from the wallet provider',
        );
      }

      const userSecretKey = this.encryptionService.decrypt(wallet.secretKey);
      const userKeypair = this.createKeypair(
        userSecretKey,
        'Invalid user wallet secret',
      );
      const assetCode = this.buildStellarAssetCode(
        sticker.playerId,
        sticker.id,
      );
      const displayAssetCode = this.buildDisplayAssetCode(
        sticker.playerId,
        sticker.id,
      );
      const asset = new Asset(assetCode, issuerKeypair.publicKey());
      const metadata = this.buildMetadata({
        name: player.name,
        team: player.team,
        rarity: player.rarity,
        imageUrl: player.imageUrl,
        displayAssetCode,
      });

      this.logger.debug(
        `Generated off-chain metadata for ${assetCode}: ${JSON.stringify(metadata)}`,
      );

      await this.fundAccountsIfTestnet([
        issuerKeypair.publicKey(),
        distributionKeypair.publicKey(),
        userKeypair.publicKey(),
      ]);

      if (
        await this.accountHasAsset(
          userKeypair.publicKey(),
          assetCode,
          issuerKeypair.publicKey(),
        )
      ) {
        return assetCode;
      }

      await this.createTrustline(distributionKeypair, asset);
      await this.createTrustline(userKeypair, asset);
      await this.sendPayment(
        issuerKeypair,
        distributionKeypair.publicKey(),
        asset,
      );
      await this.sendPayment(
        distributionKeypair,
        userKeypair.publicKey(),
        asset,
      );

      return assetCode;
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Failed to mint sticker ${stickerId}: ${this.getErrorMessage(error)}`,
      );
      throw new ServiceUnavailableException(
        'Blockchain mint failed. Sticker remains off-chain.',
      );
    }
  }

  async transferAsset(
    fromPublicKey: string,
    toPublicKey: string,
    assetCode: string,
  ): Promise<void> {
    const fromWallet =
      await this.walletRepository.findByPublicKey(fromPublicKey);
    if (!fromWallet) {
      throw new NotFoundException('Source wallet not found');
    }

    try {
      const issuerKeypair = this.getRequiredKeypair(
        'STELLAR_ISSUER_SECRET',
        process.env.STELLAR_ISSUER_SECRET,
      );
      if (!fromWallet.secretKey) {
        throw new BadRequestException(
          'Connected wallets must sign transfers from the wallet provider',
        );
      }

      const fromSecretKey = this.encryptionService.decrypt(
        fromWallet.secretKey,
      );
      const fromKeypair = this.createKeypair(
        fromSecretKey,
        'Invalid source wallet secret',
      );
      const asset = new Asset(assetCode, issuerKeypair.publicKey());

      await this.sendPayment(fromKeypair, toPublicKey, asset);
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Failed to transfer asset ${assetCode}: ${this.getErrorMessage(error)}`,
      );
      throw new ServiceUnavailableException('Blockchain transfer failed.');
    }
  }

  async prepareExternalMint(stickerId: string): Promise<PreparedExternalMint> {
    const sticker = await this.stickersRepository.findById(stickerId);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    const wallet = await this.walletRepository.findByUserId(sticker.ownerId);
    if (!wallet) {
      throw new NotFoundException('Owner wallet not found');
    }

    if (wallet.secretKey) {
      throw new BadRequestException('Custodial wallets should use direct mint');
    }

    try {
      const issuerKeypair = this.getRequiredKeypair(
        'STELLAR_ISSUER_SECRET',
        process.env.STELLAR_ISSUER_SECRET,
      );
      const assetCode = this.buildStellarAssetCode(
        sticker.playerId,
        sticker.id,
      );
      const asset = new Asset(assetCode, issuerKeypair.publicKey());

      await this.fundAccountsIfTestnet([wallet.publicKey]);

      const sourceAccount = await this.server.loadAccount(wallet.publicKey);
      const fee = await this.getFee();
      const transaction = new TransactionBuilder(sourceAccount, {
        fee,
        networkPassphrase: this.networkProvider.passphrase,
      })
        .addOperation(Operation.changeTrust({ asset, limit: '1' }))
        .setTimeout(300)
        .build();

      return {
        transactionXdr: transaction.toXDR(),
        networkPassphrase: this.networkProvider.passphrase,
        assetCode,
        publicKey: wallet.publicKey,
      };
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Failed to prepare external mint ${stickerId}: ${this.getErrorMessage(error)}`,
      );
      throw new ServiceUnavailableException(
        'Blockchain mint preparation failed.',
      );
    }
  }

  async completeExternalMint(
    stickerId: string,
    signedTrustlineXdr: string,
  ): Promise<string> {
    const sticker = await this.stickersRepository.findById(stickerId);
    if (!sticker) {
      throw new NotFoundException('Sticker not found');
    }

    const wallet = await this.walletRepository.findByUserId(sticker.ownerId);
    if (!wallet) {
      throw new NotFoundException('Owner wallet not found');
    }

    if (wallet.secretKey) {
      throw new BadRequestException('Custodial wallets should use direct mint');
    }

    try {
      const issuerKeypair = this.getRequiredKeypair(
        'STELLAR_ISSUER_SECRET',
        process.env.STELLAR_ISSUER_SECRET,
      );
      const distributionKeypair = this.getRequiredKeypair(
        'STELLAR_DISTRIBUTION_SECRET',
        process.env.STELLAR_DISTRIBUTION_SECRET,
      );
      const assetCode = this.buildStellarAssetCode(
        sticker.playerId,
        sticker.id,
      );
      const asset = new Asset(assetCode, issuerKeypair.publicKey());
      const signedTrustline = new Transaction(
        signedTrustlineXdr,
        this.networkProvider.passphrase,
      );

      await this.fundAccountsIfTestnet([
        issuerKeypair.publicKey(),
        distributionKeypair.publicKey(),
        wallet.publicKey,
      ]);

      if (
        !(await this.accountHasTrustline(
          wallet.publicKey,
          assetCode,
          issuerKeypair.publicKey(),
        ))
      ) {
        await this.server.submitTransaction(signedTrustline);
      }

      if (
        await this.accountHasAsset(
          wallet.publicKey,
          assetCode,
          issuerKeypair.publicKey(),
        )
      ) {
        return assetCode;
      }

      await this.createTrustline(distributionKeypair, asset);
      await this.sendPayment(
        issuerKeypair,
        distributionKeypair.publicKey(),
        asset,
      );
      await this.sendPayment(distributionKeypair, wallet.publicKey, asset);

      return assetCode;
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Failed to complete external mint ${stickerId}: ${this.getErrorMessage(error)}`,
      );
      throw new ServiceUnavailableException('Blockchain mint failed.');
    }
  }

  private buildMetadata(metadata: StickerNftMetadata): StickerNftMetadata {
    return metadata;
  }

  private buildDisplayAssetCode(playerId: string, stickerId: string): string {
    return `STICKER_${playerId}_${stickerId}`;
  }

  private buildStellarAssetCode(playerId: string, stickerId: string): string {
    const hash = createHash('sha256')
      .update(`${playerId}:${stickerId}`)
      .digest('hex')
      .slice(0, 11)
      .toUpperCase();

    return `S${hash}`;
  }

  private getRequiredKeypair(name: string, secretKey?: string): Keypair {
    if (!secretKey) {
      throw new BadRequestException(`${name} environment variable is required`);
    }

    return this.createKeypair(secretKey, `${name} is invalid`);
  }

  private createKeypair(secretKey: string, message: string): Keypair {
    try {
      return Keypair.fromSecret(secretKey);
    } catch {
      throw new BadRequestException(message);
    }
  }

  private async fundAccountsIfTestnet(publicKeys: string[]): Promise<void> {
    await Promise.all(
      publicKeys.map((publicKey) =>
        this.friendbotProvider.fundIfTestnet(publicKey),
      ),
    );
  }

  private async createTrustline(
    sourceKeypair: Keypair,
    asset: Asset,
  ): Promise<void> {
    const sourceAccount = await this.server.loadAccount(
      sourceKeypair.publicKey(),
    );
    const fee = await this.getFee();
    const transaction = new TransactionBuilder(sourceAccount, {
      fee,
      networkPassphrase: this.networkProvider.passphrase,
    })
      .addOperation(Operation.changeTrust({ asset, limit: '1' }))
      .setTimeout(60)
      .build();

    transaction.sign(sourceKeypair);
    await this.server.submitTransaction(transaction);
  }

  private async sendPayment(
    sourceKeypair: Keypair,
    destinationPublicKey: string,
    asset: Asset,
  ): Promise<void> {
    const sourceAccount = await this.server.loadAccount(
      sourceKeypair.publicKey(),
    );
    const fee = await this.getFee();
    const transaction = new TransactionBuilder(sourceAccount, {
      fee,
      networkPassphrase: this.networkProvider.passphrase,
    })
      .addOperation(
        Operation.payment({
          destination: destinationPublicKey,
          asset,
          amount: '1',
        }),
      )
      .setTimeout(60)
      .build();

    transaction.sign(sourceKeypair);
    await this.server.submitTransaction(transaction);
  }

  private async accountHasAsset(
    publicKey: string,
    assetCode: string,
    issuerPublicKey: string,
  ): Promise<boolean> {
    const account = await this.server.loadAccount(publicKey);

    return account.balances.some(
      (balance) =>
        'asset_code' in balance &&
        'asset_issuer' in balance &&
        balance.asset_code === assetCode &&
        balance.asset_issuer === issuerPublicKey &&
        Number(balance.balance) >= 1,
    );
  }

  private async accountHasTrustline(
    publicKey: string,
    assetCode: string,
    issuerPublicKey: string,
  ): Promise<boolean> {
    const account = await this.server.loadAccount(publicKey);

    return account.balances.some(
      (balance) =>
        'asset_code' in balance &&
        'asset_issuer' in balance &&
        balance.asset_code === assetCode &&
        balance.asset_issuer === issuerPublicKey,
    );
  }

  private async getFee(): Promise<string> {
    try {
      return String(await this.server.fetchBaseFee());
    } catch {
      return String(BASE_FEE);
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    return 'Unknown blockchain error';
  }
}

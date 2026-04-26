export const BLOCKCHAIN_SERVICE = Symbol('BLOCKCHAIN_SERVICE');

export interface PreparedExternalMint {
  transactionXdr: string;
  networkPassphrase: string;
  assetCode: string;
  publicKey: string;
}

export interface IBlockchainService {
  mintSticker(stickerId: string): Promise<string>;
  prepareExternalMint(stickerId: string): Promise<PreparedExternalMint>;
  completeExternalMint(
    stickerId: string,
    signedTrustlineXdr: string,
  ): Promise<string>;
  transferAsset(
    fromPublicKey: string,
    toPublicKey: string,
    assetCode: string,
  ): Promise<void>;
}

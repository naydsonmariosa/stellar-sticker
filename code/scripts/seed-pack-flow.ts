import 'reflect-metadata';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { Keypair } from 'stellar-sdk';
import { DataSource, Repository } from 'typeorm';
import { AlbumEntity } from '../src/modules/album/entities/album.entity';
import { AlbumStickerEntity } from '../src/modules/album/entities/album-sticker.entity';
import { PackEntity } from '../src/modules/packs/entities/pack.entity';
import {
  UserPackEntity,
  UserPackStatus,
} from '../src/modules/packs/entities/user-pack.entity';
import {
  PlayerEntity,
  PlayerRarity,
} from '../src/modules/players/entities/player.entity';
import { StickerEntity } from '../src/modules/stickers/entities/sticker.entity';
import { UserEntity } from '../src/modules/users/entities/user.entity';
import {
  WalletEntity,
  WalletType,
} from '../src/modules/wallet/entities/wallet.entity';
import { EncryptionService } from '../src/shared/crypto/encryption.service';

interface PlayerSeed {
  name: string;
  team: string;
  imageUrl: string;
  rarity: PlayerRarity;
}

interface PackSeed {
  name: string;
  price: string;
  stickerCount: number;
}

const demoUser = {
  name: 'Usuário Demo Packs',
  email: 'demo.packs@nu-sticker.local',
};

const seedPacksForAllUsers =
  (process.env.SEED_PACKS_FOR_ALL_USERS ?? '').toLowerCase() === 'true';

const players: PlayerSeed[] = [
  {
    name: 'Neymar Jr',
    team: 'Al Hilal',
    imageUrl: 'https://placehold.co/512x512?text=Neymar+Jr',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Vini Jr',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Vini+Jr',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Endrick',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Endrick',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Rodrygo',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Rodrygo',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Alisson',
    team: 'Liverpool',
    imageUrl: 'https://placehold.co/512x512?text=Alisson',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Marquinhos',
    team: 'Paris Saint-Germain',
    imageUrl: 'https://placehold.co/512x512?text=Marquinhos',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Casemiro',
    team: 'Manchester United',
    imageUrl: 'https://placehold.co/512x512?text=Casemiro',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Bruno Guimaraes',
    team: 'Newcastle United',
    imageUrl: 'https://placehold.co/512x512?text=Bruno+Guimaraes',
    rarity: PlayerRarity.COMMON,
  },
];

const packs: PackSeed[] = [
  {
    name: 'Pacote Demo Bronze',
    price: '0.00',
    stickerCount: 5,
  },
  {
    name: 'Pacote Demo Premium',
    price: '9.90',
    stickerCount: 8,
  },
];

function loadEnvFile(filePath: string): void {
  if (!existsSync(filePath)) {
    return;
  }

  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const rawValue = trimmedLine.slice(separatorIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, '');

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function isSslEnabled(): boolean {
  return ['true', '1', 'yes', 'require'].includes(
    (process.env.DB_SSL ?? '').toLowerCase(),
  );
}

function generateWallet(): { publicKey: string; secretKey: string } {
  const keypair = Keypair.random();

  return {
    publicKey: keypair.publicKey(),
    secretKey: keypair.secret(),
  };
}

async function seedPlayers(
  repository: Repository<PlayerEntity>,
): Promise<void> {
  let created = 0;
  let skipped = 0;

  for (const player of players) {
    const existingPlayer = await repository.findOne({
      where: { name: player.name, team: player.team },
    });

    if (existingPlayer) {
      skipped += 1;
      continue;
    }

    await repository.save(repository.create(player));
    created += 1;
  }

  console.log(`Players: created ${created}, skipped ${skipped}.`);
}

async function seedPacks(
  repository: Repository<PackEntity>,
): Promise<PackEntity> {
  let created = 0;
  let skipped = 0;
  let firstPack: PackEntity | null = null;

  for (const pack of packs) {
    const existingPack = await repository.findOne({
      where: { name: pack.name },
    });

    if (existingPack) {
      firstPack ??= existingPack;
      skipped += 1;
      continue;
    }

    const createdPack = await repository.save(repository.create(pack));
    firstPack ??= createdPack;
    created += 1;
  }

  console.log(`Packs: created ${created}, skipped ${skipped}.`);

  if (!firstPack) {
    throw new Error('No pack available after seed.');
  }

  return firstPack;
}

async function seedUser(
  userRepository: Repository<UserEntity>,
  walletRepository: Repository<WalletEntity>,
  albumRepository: Repository<AlbumEntity>,
): Promise<UserEntity> {
  const existingUser = await userRepository.findOne({
    where: { email: demoUser.email },
  });

  if (existingUser) {
    await ensureWallet(existingUser, walletRepository);
    await ensureAlbum(existingUser, albumRepository);
    console.log(`User: reused ${existingUser.email}.`);
    return existingUser;
  }

  const encryptionService = new EncryptionService();
  const wallet = generateWallet();
  const user = await userRepository.save(
    userRepository.create({
      ...demoUser,
      walletPublicKey: wallet.publicKey,
      walletSecretKey: encryptionService.encrypt(wallet.secretKey),
    }),
  );

  await walletRepository.save(
    walletRepository.create({
      userId: user.id,
      publicKey: wallet.publicKey,
      secretKey: encryptionService.encrypt(wallet.secretKey),
      walletType: WalletType.CUSTODIAL,
      provider: null,
      contractAddress: null,
    }),
  );
  await albumRepository.save(albumRepository.create({ userId: user.id }));

  console.log(`User: created ${user.email}.`);
  return user;
}

async function ensureWallet(
  user: UserEntity,
  repository: Repository<WalletEntity>,
): Promise<void> {
  const existingWallet = await repository.findOne({
    where: { userId: user.id },
  });

  if (existingWallet) {
    return;
  }

  await repository.save(
    repository.create({
      userId: user.id,
      publicKey: user.walletPublicKey,
      secretKey: user.walletSecretKey,
      walletType: WalletType.CUSTODIAL,
      provider: null,
      contractAddress: null,
    }),
  );
}

async function ensureAlbum(
  user: UserEntity,
  repository: Repository<AlbumEntity>,
): Promise<void> {
  const existingAlbum = await repository.findOne({
    where: { userId: user.id },
  });

  if (existingAlbum) {
    return;
  }

  await repository.save(repository.create({ userId: user.id }));
}

async function ensureUnopenedUserPack(
  repository: Repository<UserPackEntity>,
  pack: PackEntity,
  user: UserEntity,
): Promise<{ userPack: UserPackEntity; created: boolean }> {
  const existingUserPack = await repository.findOne({
    where: {
      userId: user.id,
      packId: pack.id,
      status: UserPackStatus.UNOPENED,
    },
  });

  if (existingUserPack) {
    return { userPack: existingUserPack, created: false };
  }

  const userPack = await repository.save(
    repository.create({
      userId: user.id,
      packId: pack.id,
      status: UserPackStatus.UNOPENED,
      openedAt: null,
    }),
  );

  return { userPack, created: true };
}

async function ensureUnopenedUserPackForAllUsers(
  userRepository: Repository<UserEntity>,
  userPackRepository: Repository<UserPackEntity>,
  pack: PackEntity,
): Promise<{ created: number; skipped: number }> {
  const users = await userRepository.find();
  let created = 0;
  let skipped = 0;

  for (const user of users) {
    const result = await ensureUnopenedUserPack(userPackRepository, pack, user);
    if (result.created) {
      created += 1;
    } else {
      skipped += 1;
    }
  }

  return { created, skipped };
}

async function countOwnedStickers(
  repository: Repository<StickerEntity>,
  user: UserEntity,
): Promise<number> {
  return repository.count({
    where: { ownerId: user.id },
  });
}

loadEnvFile(resolve(process.cwd(), '.env'));

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_DATABASE ?? 'nu_sticker',
  ssl: isSslEnabled() ? { rejectUnauthorized: false } : false,
  entities: [
    AlbumEntity,
    AlbumStickerEntity,
    PackEntity,
    PlayerEntity,
    StickerEntity,
    UserPackEntity,
    UserEntity,
    WalletEntity,
  ],
  synchronize: false,
});

async function seedPackFlow(): Promise<void> {
  console.log(
    `Seeding pack flow into ${process.env.DB_HOST ?? 'localhost'}:${process.env.DB_PORT ?? '5432'}/${process.env.DB_DATABASE ?? 'nu_sticker'}`,
  );

  await dataSource.initialize();

  const user = await seedUser(
    dataSource.getRepository(UserEntity),
    dataSource.getRepository(WalletEntity),
    dataSource.getRepository(AlbumEntity),
  );
  await seedPlayers(dataSource.getRepository(PlayerEntity));
  const pack = await seedPacks(dataSource.getRepository(PackEntity));
  const userPackResult = await ensureUnopenedUserPack(
    dataSource.getRepository(UserPackEntity),
    pack,
    user,
  );
  const userPackSummary = seedPacksForAllUsers
    ? await ensureUnopenedUserPackForAllUsers(
        dataSource.getRepository(UserEntity),
        dataSource.getRepository(UserPackEntity),
        pack,
      )
    : null;
  const ownedStickerCount = await countOwnedStickers(
    dataSource.getRepository(StickerEntity),
    user,
  );

  console.log(
    `Ready to open "${pack.name}" for ${user.email}. Current owned stickers: ${ownedStickerCount}.`,
  );
  if (userPackSummary) {
    console.log(
      `User packs for all users: created ${userPackSummary.created}, skipped ${userPackSummary.skipped}.`,
    );
  } else {
    console.log(
      'User packs for all users: skipped. Set SEED_PACKS_FOR_ALL_USERS=true to enable.',
    );
  }
  console.log(`Demo user id: ${user.id}`);
  console.log(`Demo pack id: ${pack.id}`);
  console.log(`Demo user pack id: ${userPackResult.userPack.id}`);

  await dataSource.destroy();
}

seedPackFlow().catch(async (error: Error) => {
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  console.error(error.message);
  process.exit(1);
});

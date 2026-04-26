import 'reflect-metadata';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { DataSource } from 'typeorm';
import { PackEntity } from '../src/modules/packs/entities/pack.entity';
import {
  UserPackEntity,
  UserPackStatus,
} from '../src/modules/packs/entities/user-pack.entity';
import { UserEntity } from '../src/modules/users/entities/user.entity';

interface GrantOptions {
  userEmail?: string;
  userId?: string;
  packName?: string;
  packId?: string;
  quantity: number;
}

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

function parseArgs(args: string[]): GrantOptions {
  const options: GrantOptions = { quantity: 1 };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const nextValue = args[index + 1];

    if (!nextValue) {
      continue;
    }

    if (arg === '--user-email') {
      options.userEmail = nextValue;
      index += 1;
      continue;
    }

    if (arg === '--user-id') {
      options.userId = nextValue;
      index += 1;
      continue;
    }

    if (arg === '--pack-name') {
      options.packName = nextValue;
      index += 1;
      continue;
    }

    if (arg === '--pack-id') {
      options.packId = nextValue;
      index += 1;
      continue;
    }

    if (arg === '--quantity') {
      options.quantity = Number(nextValue);
      index += 1;
    }
  }

  if (!options.userEmail && !options.userId) {
    throw new Error('Provide --user-email or --user-id.');
  }

  if (!options.packName && !options.packId) {
    throw new Error('Provide --pack-name or --pack-id.');
  }

  if (!Number.isInteger(options.quantity) || options.quantity < 1) {
    throw new Error('--quantity must be a positive integer.');
  }

  return options;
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
  entities: [PackEntity, UserEntity, UserPackEntity],
  synchronize: false,
});

async function grantUserPack(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));

  console.log(
    `Granting user pack into ${process.env.DB_HOST ?? 'localhost'}:${process.env.DB_PORT ?? '5432'}/${process.env.DB_DATABASE ?? 'nu_sticker'}`,
  );

  await dataSource.initialize();

  const userRepository = dataSource.getRepository(UserEntity);
  const packRepository = dataSource.getRepository(PackEntity);
  const userPackRepository = dataSource.getRepository(UserPackEntity);

  const user = options.userId
    ? await userRepository.findOne({ where: { id: options.userId } })
    : await userRepository.findOne({ where: { email: options.userEmail } });
  if (!user) {
    throw new Error('User not found.');
  }

  const pack = options.packId
    ? await packRepository.findOne({ where: { id: options.packId } })
    : await packRepository.findOne({ where: { name: options.packName } });
  if (!pack) {
    throw new Error('Pack not found.');
  }

  const userPacks = Array.from({ length: options.quantity }, () =>
    userPackRepository.create({
      userId: user.id,
      packId: pack.id,
      status: UserPackStatus.UNOPENED,
      openedAt: null,
    }),
  );

  const createdUserPacks = await userPackRepository.save(userPacks);

  console.log(
    `Granted ${createdUserPacks.length} "${pack.name}" pack(s) to ${user.email}.`,
  );
  console.log(`User id: ${user.id}`);
  console.log(`Pack id: ${pack.id}`);
  console.log(
    `User pack ids: ${createdUserPacks.map((userPack) => userPack.id).join(', ')}`,
  );

  await dataSource.destroy();
}

grantUserPack().catch(async (error: Error) => {
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  console.error(error.message);
  process.exit(1);
});

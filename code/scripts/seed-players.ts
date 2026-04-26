import 'reflect-metadata';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { DataSource } from 'typeorm';
import {
  PlayerEntity,
  PlayerRarity,
} from '../src/modules/players/entities/player.entity';

interface PlayerSeed {
  name: string;
  team: string;
  imageUrl: string;
  rarity: PlayerRarity;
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

loadEnvFile(resolve(process.cwd(), '.env'));

const players: PlayerSeed[] = [
  {
    name: 'Lionel Messi',
    team: 'Inter Miami',
    imageUrl: 'https://placehold.co/512x512?text=Lionel+Messi',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Cristiano Ronaldo',
    team: 'Al Nassr',
    imageUrl: 'https://placehold.co/512x512?text=Cristiano+Ronaldo',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Kylian Mbappe',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Kylian+Mbappe',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Erling Haaland',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Erling+Haaland',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Jude Bellingham',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Jude+Bellingham',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Vinicius Junior',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Vinicius+Junior',
    rarity: PlayerRarity.EPIC,
  },
  {
    name: 'Kevin De Bruyne',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Kevin+De+Bruyne',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Mohamed Salah',
    team: 'Liverpool',
    imageUrl: 'https://placehold.co/512x512?text=Mohamed+Salah',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Harry Kane',
    team: 'Bayern Munich',
    imageUrl: 'https://placehold.co/512x512?text=Harry+Kane',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Bukayo Saka',
    team: 'Arsenal',
    imageUrl: 'https://placehold.co/512x512?text=Bukayo+Saka',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Rodri',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Rodri',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Lautaro Martinez',
    team: 'Inter Milan',
    imageUrl: 'https://placehold.co/512x512?text=Lautaro+Martinez',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Antoine Griezmann',
    team: 'Atletico Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Antoine+Griezmann',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Bruno Fernandes',
    team: 'Manchester United',
    imageUrl: 'https://placehold.co/512x512?text=Bruno+Fernandes',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Pedri',
    team: 'Barcelona',
    imageUrl: 'https://placehold.co/512x512?text=Pedri',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Florian Wirtz',
    team: 'Bayer Leverkusen',
    imageUrl: 'https://placehold.co/512x512?text=Florian+Wirtz',
    rarity: PlayerRarity.RARE,
  },
  {
    name: 'Alisson Becker',
    team: 'Liverpool',
    imageUrl: 'https://placehold.co/512x512?text=Alisson+Becker',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Ederson',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Ederson',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Virgil van Dijk',
    team: 'Liverpool',
    imageUrl: 'https://placehold.co/512x512?text=Virgil+van+Dijk',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Ruben Dias',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Ruben+Dias',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'William Saliba',
    team: 'Arsenal',
    imageUrl: 'https://placehold.co/512x512?text=William+Saliba',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Achraf Hakimi',
    team: 'Paris Saint-Germain',
    imageUrl: 'https://placehold.co/512x512?text=Achraf+Hakimi',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Federico Valverde',
    team: 'Real Madrid',
    imageUrl: 'https://placehold.co/512x512?text=Federico+Valverde',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Declan Rice',
    team: 'Arsenal',
    imageUrl: 'https://placehold.co/512x512?text=Declan+Rice',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Martin Odegaard',
    team: 'Arsenal',
    imageUrl: 'https://placehold.co/512x512?text=Martin+Odegaard',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Rafael Leao',
    team: 'AC Milan',
    imageUrl: 'https://placehold.co/512x512?text=Rafael+Leao',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Victor Osimhen',
    team: 'Napoli',
    imageUrl: 'https://placehold.co/512x512?text=Victor+Osimhen',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Jamal Musiala',
    team: 'Bayern Munich',
    imageUrl: 'https://placehold.co/512x512?text=Jamal+Musiala',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Phil Foden',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Phil+Foden',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Bernardo Silva',
    team: 'Manchester City',
    imageUrl: 'https://placehold.co/512x512?text=Bernardo+Silva',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Son Heung-min',
    team: 'Tottenham Hotspur',
    imageUrl: 'https://placehold.co/512x512?text=Son+Heung-min',
    rarity: PlayerRarity.COMMON,
  },
  {
    name: 'Gavi',
    team: 'Barcelona',
    imageUrl: 'https://placehold.co/512x512?text=Gavi',
    rarity: PlayerRarity.COMMON,
  },
];

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_DATABASE ?? 'nu_sticker',
  ssl: isSslEnabled() ? { rejectUnauthorized: false } : false,
  entities: [PlayerEntity],
  synchronize: false,
});

async function seedPlayers(): Promise<void> {
  console.log(
    `Seeding players into ${process.env.DB_HOST ?? 'localhost'}:${process.env.DB_PORT ?? '5432'}/${process.env.DB_DATABASE ?? 'nu_sticker'}`,
  );

  await dataSource.initialize();
  const repository = dataSource.getRepository(PlayerEntity);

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

  await dataSource.destroy();
  console.log(
    `Players seed completed. Created: ${created}. Skipped: ${skipped}.`,
  );
}

seedPlayers().catch(async (error: Error) => {
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  console.error(error.message);
  process.exit(1);
});

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'players_rarity_enum') THEN
    CREATE TYPE players_rarity_enum AS ENUM ('COMMON', 'RARE', 'EPIC');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stickers_status_enum') THEN
    CREATE TYPE stickers_status_enum AS ENUM ('OWNED', 'LISTED', 'TRADED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'stickers_mint_status_enum') THEN
    CREATE TYPE stickers_mint_status_enum AS ENUM ('NOT_MINTED', 'MINTING', 'MINTED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_packs_status_enum') THEN
    CREATE TYPE user_packs_status_enum AS ENUM ('UNOPENED', 'OPENED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wallets_wallet_type_enum') THEN
    CREATE TYPE wallets_wallet_type_enum AS ENUM ('CUSTODIAL', 'EXTERNAL', 'PASSKEY_SMART_WALLET');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  email varchar NOT NULL,
  "walletPublicKey" varchar NOT NULL,
  "walletSecretKey" varchar NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_email_unique UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL,
  "publicKey" varchar NOT NULL,
  "secretKey" varchar NULL,
  "walletType" wallets_wallet_type_enum NOT NULL DEFAULT 'CUSTODIAL',
  provider varchar NULL,
  "contractAddress" varchar NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT wallets_user_id_unique UNIQUE ("userId"),
  CONSTRAINT wallets_user_id_fk
    FOREIGN KEY ("userId")
    REFERENCES users (id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  team varchar NOT NULL,
  "imageUrl" varchar NOT NULL,
  rarity players_rarity_enum NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT players_name_team_unique UNIQUE (name, team)
);

CREATE TABLE IF NOT EXISTS stickers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "playerId" uuid NOT NULL,
  "ownerId" uuid NOT NULL,
  "tokenId" varchar NULL,
  "isMinted" boolean NOT NULL DEFAULT false,
  "isInAlbum" boolean NOT NULL DEFAULT false,
  "mintStatus" stickers_mint_status_enum NOT NULL DEFAULT 'NOT_MINTED',
  status stickers_status_enum NOT NULL DEFAULT 'OWNED',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT stickers_player_id_fk
    FOREIGN KEY ("playerId")
    REFERENCES players (id)
    ON DELETE RESTRICT,
  CONSTRAINT stickers_owner_id_fk
    FOREIGN KEY ("ownerId")
    REFERENCES users (id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  price numeric(12, 2) NOT NULL,
  "stickerCount" integer NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT packs_sticker_count_positive CHECK ("stickerCount" > 0),
  CONSTRAINT packs_price_non_negative CHECK (price >= 0)
);

CREATE TABLE IF NOT EXISTS user_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL,
  "packId" uuid NOT NULL,
  status user_packs_status_enum NOT NULL DEFAULT 'UNOPENED',
  "openedAt" timestamptz NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_packs_user_id_fk
    FOREIGN KEY ("userId")
    REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT user_packs_pack_id_fk
    FOREIGN KEY ("packId")
    REFERENCES packs (id)
    ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT albums_user_id_unique UNIQUE ("userId"),
  CONSTRAINT albums_user_id_fk
    FOREIGN KEY ("userId")
    REFERENCES users (id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS album_stickers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "albumId" uuid NOT NULL,
  "stickerId" uuid NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT album_stickers_sticker_id_unique UNIQUE ("stickerId"),
  CONSTRAINT album_stickers_album_id_fk
    FOREIGN KEY ("albumId")
    REFERENCES albums (id)
    ON DELETE CASCADE,
  CONSTRAINT album_stickers_sticker_id_fk
    FOREIGN KEY ("stickerId")
    REFERENCES stickers (id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets ("userId");
CREATE INDEX IF NOT EXISTS idx_players_rarity ON players (rarity);
CREATE INDEX IF NOT EXISTS idx_stickers_owner_id ON stickers ("ownerId");
CREATE INDEX IF NOT EXISTS idx_stickers_player_id ON stickers ("playerId");
CREATE INDEX IF NOT EXISTS idx_stickers_status ON stickers (status);
CREATE INDEX IF NOT EXISTS idx_stickers_mint_status ON stickers ("mintStatus");
CREATE INDEX IF NOT EXISTS idx_stickers_is_in_album ON stickers ("isInAlbum");
CREATE INDEX IF NOT EXISTS idx_user_packs_user_id ON user_packs ("userId");
CREATE INDEX IF NOT EXISTS idx_user_packs_pack_id ON user_packs ("packId");
CREATE INDEX IF NOT EXISTS idx_user_packs_status ON user_packs (status);
CREATE INDEX IF NOT EXISTS idx_albums_user_id ON albums ("userId");
CREATE INDEX IF NOT EXISTS idx_album_stickers_album_id ON album_stickers ("albumId");
CREATE INDEX IF NOT EXISTS idx_album_stickers_sticker_id ON album_stickers ("stickerId");

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_users_updated_at ON users;
CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_wallets_updated_at ON wallets;
CREATE TRIGGER set_wallets_updated_at
BEFORE UPDATE ON wallets
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_players_updated_at ON players;
CREATE TRIGGER set_players_updated_at
BEFORE UPDATE ON players
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_stickers_updated_at ON stickers;
CREATE TRIGGER set_stickers_updated_at
BEFORE UPDATE ON stickers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_packs_updated_at ON packs;
CREATE TRIGGER set_packs_updated_at
BEFORE UPDATE ON packs
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_user_packs_updated_at ON user_packs;
CREATE TRIGGER set_user_packs_updated_at
BEFORE UPDATE ON user_packs
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_albums_updated_at ON albums;
CREATE TRIGGER set_albums_updated_at
BEFORE UPDATE ON albums
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS set_album_stickers_updated_at ON album_stickers;
CREATE TRIGGER set_album_stickers_updated_at
BEFORE UPDATE ON album_stickers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wallets_wallet_type_enum') THEN
    CREATE TYPE wallets_wallet_type_enum AS ENUM ('CUSTODIAL', 'EXTERNAL', 'PASSKEY_SMART_WALLET');
  END IF;
END $$;

ALTER TABLE wallets
  ALTER COLUMN "secretKey" DROP NOT NULL;

ALTER TABLE wallets
  ADD COLUMN IF NOT EXISTS "walletType" wallets_wallet_type_enum NOT NULL DEFAULT 'CUSTODIAL';

ALTER TABLE wallets
  ADD COLUMN IF NOT EXISTS provider varchar NULL;

ALTER TABLE wallets
  ADD COLUMN IF NOT EXISTS "contractAddress" varchar NULL;

ALTER TABLE users
  ALTER COLUMN "walletSecretKey" DROP NOT NULL;

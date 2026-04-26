import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum WalletType {
  CUSTODIAL = 'CUSTODIAL',
  EXTERNAL = 'EXTERNAL',
  PASSKEY_SMART_WALLET = 'PASSKEY_SMART_WALLET',
}

@Entity('wallets')
export class WalletEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  userId: string;

  @Column()
  publicKey: string;

  @Column({ nullable: true })
  secretKey: string | null;

  @Column({
    type: 'enum',
    enum: WalletType,
    default: WalletType.CUSTODIAL,
  })
  walletType: WalletType;

  @Column({ nullable: true })
  provider: string | null;

  @Column({ nullable: true })
  contractAddress: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

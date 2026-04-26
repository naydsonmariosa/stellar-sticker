import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum StickerStatus {
  OWNED = 'OWNED',
  LISTED = 'LISTED',
  TRADED = 'TRADED',
}

export enum StickerMintStatus {
  NOT_MINTED = 'NOT_MINTED',
  MINTING = 'MINTING',
  MINTED = 'MINTED',
}

@Entity('stickers')
export class StickerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  playerId: string;

  @Column()
  ownerId: string;

  @Column({ nullable: true })
  tokenId: string | null;

  @Column({ default: false })
  isMinted: boolean;

  @Column({ default: false })
  isInAlbum: boolean;

  @Column({
    type: 'enum',
    enum: StickerMintStatus,
    default: StickerMintStatus.NOT_MINTED,
  })
  mintStatus: StickerMintStatus;

  @Column({ type: 'enum', enum: StickerStatus, default: StickerStatus.OWNED })
  status: StickerStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

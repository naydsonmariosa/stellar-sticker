import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { StickerEntity } from '../../stickers/entities/sticker.entity';
import { AlbumEntity } from './album.entity';

@Entity('album_stickers')
@Unique(['stickerId'])
export class AlbumStickerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  albumId: string;

  @Column()
  stickerId: string;

  @ManyToOne(() => AlbumEntity, (album) => album.albumStickers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'albumId' })
  album: AlbumEntity;

  @ManyToOne(() => StickerEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stickerId' })
  sticker: StickerEntity;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

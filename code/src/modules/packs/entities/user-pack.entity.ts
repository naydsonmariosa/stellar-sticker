import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PackEntity } from './pack.entity';

export enum UserPackStatus {
  UNOPENED = 'UNOPENED',
  OPENED = 'OPENED',
}

@Entity('user_packs')
export class UserPackEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  packId: string;

  @ManyToOne(() => PackEntity)
  @JoinColumn({ name: 'packId' })
  pack: PackEntity;

  @Column({
    type: 'enum',
    enum: UserPackStatus,
    default: UserPackStatus.UNOPENED,
  })
  status: UserPackStatus;

  @Column({ type: 'timestamptz', nullable: true })
  openedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

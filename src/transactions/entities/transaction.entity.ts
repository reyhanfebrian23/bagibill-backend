import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

import { TransactionStatus } from '../enums/transaction-status.enum';

@Entity('transactions')
export class Kasbon {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'uuid',
    unique: true,
    generated: 'uuid',
  })
  uuid: string;

  @Column()
  title: string;

  @Column({
    name: 'transaction_date',
    type: 'date',
  })
  transactionDate: Date;

  @Column({
    name: 'place_id',
    nullable: true,
  })
  placeId: number | null;

  @Column({
    name: 'created_by',
  })
  createdBy: number;

  @Column({
    name: 'tax_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  taxPercentage: number;

  @Column({
    name: 'total_amount',
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @Column({
    name: 'is_archived',
    default: false,
  })
  isArchived: boolean;

  @Column({
    name: 'receipt_url',
    nullable: true,
  })
  receiptUrl: string | null;

  @Column({
    nullable: true,
  })
  notes: string;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
  })
  deletedAt: Date;
}

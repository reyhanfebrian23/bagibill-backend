import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { PaymentStatus } from '../enums/payment-status.enum';
import { TransactionUserRole } from '../enums/transaction-user-role.enum';

@Entity('transaction_users')
export class TransactionUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'uuid',
    unique: true,
    generated: 'uuid',
  })
  uuid: string;

  @Column({
    name: 'transaction_id',
  })
  transactionId: number;

  @Column({
    name: 'user_id',
  })
  userId: number;

  @Column({
    type: 'enum',
    enum: TransactionUserRole,
    default: TransactionUserRole.MEMBER,
  })
  role: TransactionUserRole;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  amount: number;

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({
    name: 'paid_at',
    type: 'timestamp',
    nullable: true,
  })
  paidAt: Date | null;

  @Column({
    name: 'approved_at',
    type: 'timestamp',
    nullable: true,
  })
  approvedAt: Date | null;

  @Column({
    name: 'approved_by',
    type: 'int',
    nullable: true,
  })
  approvedBy: number | null;

  @Column({
    name: 'rejection_reason',
    type: 'varchar',
    nullable: true,
  })
  rejectionReason: string | null;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;
}

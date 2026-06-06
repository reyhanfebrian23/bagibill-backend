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
    nullable: true,
  })
  paidAt: Date;

  @Column({
    name: 'approved_at',
    nullable: true,
  })
  approvedAt: Date;

  @Column({
    name: 'approved_by',
    nullable: true,
  })
  approvedBy: number;

  @Column({
    name: 'rejection_reason',
    nullable: true,
  })
  rejectionReason: string;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;
}

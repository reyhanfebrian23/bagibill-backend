import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('transaction_items')
export class TransactionItem {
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
    name: 'menu_id',
    nullable: true,
  })
  menuId: number;

  @Column({
    name: 'menu_name',
  })
  menuName: string;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  price: number;

  @Column()
  quantity: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  subtotal: number;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt: Date;
}

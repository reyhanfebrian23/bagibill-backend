import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Transaction } from './entities/transaction.entity';
import { TransactionItem } from './entities/transaction-item.entity';
import { TransactionUser } from './entities/transaction-user.entity';
import { TransactionUserItem } from './entities/transaction-user-item.entity';
import { User } from '../users/entities/user.entity';
import { WhatsappService } from '../whatsapp/whatsapp.service';

import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { AssignItemsDto } from './dto/assign-items.dto';
import { PaymentActionDto } from './dto/payment-action.dto';

import { TransactionStatus } from './enums/transaction-status.enum';
import { TransactionUserRole } from './enums/transaction-user-role.enum';
import { PaymentStatus } from './enums/payment-status.enum';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @InjectRepository(TransactionItem)
    private readonly transactionItemRepository: Repository<TransactionItem>,

    @InjectRepository(TransactionUser)
    private readonly transactionUserRepository: Repository<TransactionUser>,

    @InjectRepository(TransactionUserItem)
    private readonly transactionUserItemRepository: Repository<TransactionUserItem>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly whatsappService: WhatsappService,
  ) {}

  async create(dto: CreateTransactionDto, userId: number) {
    const totalBeforeTax = dto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const tax = dto.tax_percentage ?? 0;
    const totalAmount = totalBeforeTax + totalBeforeTax * (tax / 100);

    const transaction = this.transactionRepository.create({
      title: dto.title,
      transactionDate: new Date(dto.date),
      createdBy: userId,
      taxPercentage: tax,
      totalAmount,
      receiptUrl: dto.receipt_url ?? null,
      notes: dto.notes ?? null,
    });

    await this.transactionRepository.save(transaction);

    const items = dto.items.map((item) =>
      this.transactionItemRepository.create({
        transactionId: transaction.id,
        menuName: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      }),
    );

    await this.transactionItemRepository.save(items);

    const creator = this.transactionUserRepository.create({
      transactionId: transaction.id,
      userId,
      role: TransactionUserRole.PIC,
      amount: 0,
      paymentStatus: PaymentStatus.UNPAID,
    });

    await this.transactionUserRepository.save(creator);

    return {
      id: transaction.id,
      uuid: transaction.uuid,
      title: transaction.title,
      transactionDate: transaction.transactionDate,
      taxPercentage: Number(transaction.taxPercentage),
      totalAmount: Number(transaction.totalAmount),
      receiptUrl: transaction.receiptUrl,
      notes: transaction.notes,
      status: transaction.status,
      createdAt: transaction.createdAt,
      items: items.map((item) => ({
        id: item.id,
        menuName: item.menuName,
        price: Number(item.price),
        quantity: item.quantity,
        subtotal: Number(item.subtotal),
      })),
    };
  }

  async getDashboard(userId: number) {
    const participations = await this.transactionUserRepository.find({
      where: { userId },
    });

    if (participations.length === 0) {
      return {
        transactions: [],
        summary: { totalActiveBill: 0, totalUnpaid: 0 },
      };
    }

    const transactionIds = participations.map((p) => p.transactionId);

    const transactions = await this.transactionRepository.find({
      where: { id: In(transactionIds), isArchived: false },
      order: { createdAt: 'DESC' },
    });

    const nonArchivedIds = new Set(transactions.map((t) => t.id));

    const result = await Promise.all(
      transactions.map(async (tx) => {
        const txUsers = await this.transactionUserRepository.find({
          where: { transactionId: tx.id },
        });

        const myParticipation = participations.find(
          (p) => p.transactionId === tx.id,
        );

        const unpaidCount = txUsers.filter(
          (u) => u.paymentStatus !== PaymentStatus.PAID,
        ).length;

        return {
          id: tx.id,
          uuid: tx.uuid,
          title: tx.title,
          transactionDate: tx.transactionDate,
          totalAmount: Number(tx.totalAmount),
          status: tx.status,
          createdAt: tx.createdAt,
          participantCount: txUsers.length,
          unpaidCount,
          myAmount: Number(myParticipation?.amount ?? 0),
          myPaymentStatus: myParticipation?.paymentStatus,
        };
      }),
    );

    const totalActiveBill = result
      .filter((t) => t.status === TransactionStatus.PENDING)
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const totalUnpaid = participations
      .filter(
        (p) =>
          nonArchivedIds.has(p.transactionId) &&
          p.paymentStatus !== PaymentStatus.PAID,
      )
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      transactions: result,
      summary: { totalActiveBill, totalUnpaid },
    };
  }

  async findOne(transactionId: number, userId: number) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    const participation = await this.transactionUserRepository.findOne({
      where: { transactionId, userId },
    });

    if (!participation)
      throw new ForbiddenException('Anda bukan peserta transaksi ini');

    const items = await this.transactionItemRepository.find({
      where: { transactionId },
    });

    const txUsers = await this.transactionUserRepository.find({
      where: { transactionId },
    });

    const breakdown = await Promise.all(
      txUsers.map(async (txUser) => {
        const user = await this.userRepository.findOne({
          where: { id: txUser.userId },
        });
        return {
          userId: txUser.userId,
          name: user?.name ?? null,
          avatar: user?.avatar ?? null,
          amount: Number(txUser.amount),
          paymentStatus: txUser.paymentStatus,
          role: txUser.role,
          paidAt: txUser.paidAt,
        };
      }),
    );

    const paidAmount = breakdown
      .filter((b) => b.paymentStatus === PaymentStatus.PAID)
      .reduce((sum, b) => sum + b.amount, 0);

    return {
      id: transaction.id,
      uuid: transaction.uuid,
      title: transaction.title,
      transactionDate: transaction.transactionDate,
      taxPercentage: Number(transaction.taxPercentage),
      totalAmount: Number(transaction.totalAmount),
      receiptUrl: transaction.receiptUrl,
      notes: transaction.notes,
      status: transaction.status,
      createdAt: transaction.createdAt,
      items: items.map((item) => ({
        id: item.id,
        uuid: item.uuid,
        menuName: item.menuName,
        price: Number(item.price),
        quantity: item.quantity,
        subtotal: Number(item.subtotal),
      })),
      breakdown,
      paidAmount,
      paidCount: breakdown.filter((b) => b.paymentStatus === PaymentStatus.PAID).length,
      totalCount: breakdown.length,
    };
  }

  async addParticipants(
    transactionId: number,
    dto: AddParticipantsDto,
    requesterId: number,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat menambah peserta');
    }

    const foundUsers = await this.userRepository.findBy({
      id: In(dto.user_ids),
    });

    if (foundUsers.length !== dto.user_ids.length) {
      throw new BadRequestException('Beberapa user tidak ditemukan');
    }

    const existing = await this.transactionUserRepository.find({
      where: { transactionId },
    });
    const existingUserIds = existing.map((e) => e.userId);

    const newUserIds = dto.user_ids.filter(
      (id) => !existingUserIds.includes(id),
    );

    if (newUserIds.length === 0) {
      return { message: 'Semua peserta sudah ditambahkan' };
    }

    const participants = newUserIds.map((uid) =>
      this.transactionUserRepository.create({
        transactionId,
        userId: uid,
        role: TransactionUserRole.MEMBER,
        amount: 0,
        paymentStatus: PaymentStatus.UNPAID,
      }),
    );

    await this.transactionUserRepository.save(participants);

    return { message: 'Peserta berhasil ditambahkan', added: newUserIds.length };
  }

  async assignItems(
    transactionId: number,
    dto: AssignItemsDto,
    requesterId: number,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat assign items');
    }

    const txUsers = await this.transactionUserRepository.find({
      where: { transactionId },
    });

    const txUserMap = new Map(txUsers.map((u) => [u.userId, u]));

    for (const a of dto.assignments) {
      if (!txUserMap.has(a.user_id)) {
        throw new BadRequestException(
          `User ${a.user_id} bukan peserta transaksi ini`,
        );
      }
    }

    const txUserIds = txUsers.map((u) => u.id);

    if (txUserIds.length > 0) {
      await this.transactionUserItemRepository.delete({
        transactionUserId: In(txUserIds),
      });
    }

    const itemsToCreate = dto.assignments.map((a) => {
      const txUser = txUserMap.get(a.user_id)!;
      return this.transactionUserItemRepository.create({
        transactionUserId: txUser.id,
        transactionItemId: a.transaction_item_id,
        amount: a.amount,
      });
    });

    await this.transactionUserItemRepository.save(itemsToCreate);

    for (const txUser of txUsers) {
      const userItems = await this.transactionUserItemRepository.find({
        where: { transactionUserId: txUser.id },
      });
      const totalAmount = userItems.reduce(
        (sum, item) => sum + Number(item.amount),
        0,
      );
      await this.transactionUserRepository.update(txUser.id, {
        amount: totalAmount,
      });
    }

    return { message: 'Items berhasil di-assign' };
  }

  async getTracking(transactionId: number, userId: number) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    const participation = await this.transactionUserRepository.findOne({
      where: { transactionId, userId },
    });

    if (!participation)
      throw new ForbiddenException('Anda bukan peserta transaksi ini');

    const txUsers = await this.transactionUserRepository.find({
      where: { transactionId },
    });

    const participants = await Promise.all(
      txUsers.map(async (txUser) => {
        const user = await this.userRepository.findOne({
          where: { id: txUser.userId },
        });
        return {
          userId: txUser.userId,
          name: user?.name ?? null,
          avatar: user?.avatar ?? null,
          whatsappNumber: user?.whatsappNumber ?? null,
          amount: Number(txUser.amount),
          paymentStatus: txUser.paymentStatus,
          role: txUser.role,
          paidAt: txUser.paidAt,
          approvedAt: txUser.approvedAt,
          rejectionReason: txUser.rejectionReason,
        };
      }),
    );

    const paidCount = participants.filter(
      (p) => p.paymentStatus === PaymentStatus.PAID,
    ).length;
    const totalCount = participants.length;

    return {
      transaction: {
        id: transaction.id,
        uuid: transaction.uuid,
        title: transaction.title,
        totalAmount: Number(transaction.totalAmount),
        status: transaction.status,
      },
      participants,
      paidCount,
      totalCount,
      progressPercentage:
        totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0,
    };
  }

  async approvePayment(
    transactionId: number,
    targetUserId: number,
    requesterId: number,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat menyetujui pembayaran');
    }

    const txUser = await this.transactionUserRepository.findOne({
      where: { transactionId, userId: targetUserId },
    });

    if (!txUser) throw new NotFoundException('Peserta tidak ditemukan');

    if (txUser.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Pembayaran sudah disetujui sebelumnya');
    }

    await this.transactionUserRepository.update(txUser.id, {
      paymentStatus: PaymentStatus.PAID,
      paidAt: new Date(),
      approvedAt: new Date(),
      approvedBy: requesterId,
    });

    return { message: 'Pembayaran berhasil disetujui' };
  }

  async rejectPayment(
    transactionId: number,
    targetUserId: number,
    requesterId: number,
    dto: PaymentActionDto,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat menolak pembayaran');
    }

    const txUser = await this.transactionUserRepository.findOne({
      where: { transactionId, userId: targetUserId },
    });

    if (!txUser) throw new NotFoundException('Peserta tidak ditemukan');

    if (txUser.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Tidak dapat menolak pembayaran yang sudah disetujui');
    }

    await this.transactionUserRepository.update(txUser.id, {
      paymentStatus: PaymentStatus.REJECTED,
      rejectionReason: dto.reason ?? null,
    });

    return { message: 'Pembayaran ditolak' };
  }

  async sendReminder(
    transactionId: number,
    targetUserId: number,
    requesterId: number,
  ) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat mengirim pengingat');
    }

    const txUser = await this.transactionUserRepository.findOne({
      where: { transactionId, userId: targetUserId },
    });

    if (!txUser) throw new NotFoundException('Peserta tidak ditemukan');

    if (txUser.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Peserta ini sudah melakukan pembayaran');
    }

    const user = await this.userRepository.findOne({
      where: { id: targetUserId },
    });

    if (!user) throw new NotFoundException('User tidak ditemukan');

    const formattedAmount = Number(txUser.amount).toLocaleString('id-ID');
    const message =
      `Halo ${user.name}!\n\n` +
      `Pengingat tagihan *${transaction.title}*.\n\n` +
      `Tagihanmu: *Rp ${formattedAmount}*\n\n` +
      `Mohon segera lakukan pembayaran. Terima kasih!`;

    await this.whatsappService.sendMessage(user.whatsappNumber, message);

    return { message: 'Pengingat berhasil dikirim' };
  }

  async shareToWhatsApp(transactionId: number, requesterId: number) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat berbagi tagihan');
    }

    const txUsers = await this.transactionUserRepository.find({
      where: { transactionId },
    });

    const recipients: Array<{ to: string; message: string }> = [];

    for (const txUser of txUsers) {
      if (txUser.userId === requesterId) continue;

      const user = await this.userRepository.findOne({
        where: { id: txUser.userId },
      });

      if (!user) continue;

      const formattedAmount = Number(txUser.amount).toLocaleString('id-ID');
      const message =
        `Halo ${user.name}!\n\n` +
        `Kamu memiliki tagihan dari *${transaction.title}*.\n\n` +
        `Tagihanmu: *Rp ${formattedAmount}*\n\n` +
        `Mohon lakukan pembayaran segera. Terima kasih!`;

      recipients.push({ to: user.whatsappNumber, message });
    }

    if (recipients.length === 0) {
      return { message: 'Tidak ada peserta lain untuk dikirim pesan' };
    }

    const results = await this.whatsappService.blastMessages(recipients);

    return { message: 'Tagihan berhasil dibagikan', results };
  }

  async completeTransaction(transactionId: number, requesterId: number) {
    const transaction = await this.transactionRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan');

    if (transaction.createdBy !== requesterId) {
      throw new ForbiddenException('Hanya PIC yang dapat menyelesaikan transaksi');
    }

    if (transaction.status === TransactionStatus.COMPLETED) {
      throw new BadRequestException('Transaksi sudah selesai');
    }

    await this.transactionRepository.update(transactionId, {
      status: TransactionStatus.COMPLETED,
    });

    return { message: 'Transaksi berhasil diselesaikan' };
  }
}

import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { AssignItemsDto } from './dto/assign-items.dto';
import { PaymentActionDto } from './dto/payment-action.dto';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @ApiOperation({ summary: 'Buat transaksi baru' })
  @ApiResponse({ status: 201, description: 'Transaksi berhasil dibuat' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() dto: CreateTransactionDto, @Request() req: any) {
    return this.transactionsService.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Ambil semua transaksi milik user yang sedang login (dashboard)' })
  @ApiResponse({ status: 200, description: 'Daftar transaksi user' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getDashboard(@Request() req: any) {
    return this.transactionsService.getDashboard(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ambil detail transaksi berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 200, description: 'Detail transaksi' })
  @ApiResponse({ status: 403, description: 'Akses ditolak' })
  @ApiResponse({ status: 404, description: 'Transaksi tidak ditemukan' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.transactionsService.findOne(id, req.user.id);
  }

  @Post(':id/participants')
  @ApiOperation({ summary: 'Tambah peserta ke transaksi' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 201, description: 'Peserta berhasil ditambahkan' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat menambah peserta' })
  @ApiResponse({ status: 404, description: 'Transaksi tidak ditemukan' })
  addParticipants(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddParticipantsDto,
    @Request() req: any,
  ) {
    return this.transactionsService.addParticipants(id, dto, req.user.id);
  }

  @Post(':id/assign-items')
  @ApiOperation({ summary: 'Assign item transaksi ke peserta' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 201, description: 'Item berhasil di-assign' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat assign item' })
  @ApiResponse({ status: 404, description: 'Transaksi atau item tidak ditemukan' })
  assignItems(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignItemsDto,
    @Request() req: any,
  ) {
    return this.transactionsService.assignItems(id, dto, req.user.id);
  }

  @Get(':id/tracking')
  @ApiOperation({ summary: 'Lihat status pembayaran semua peserta dalam transaksi' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 200, description: 'Informasi tracking pembayaran' })
  @ApiResponse({ status: 403, description: 'Akses ditolak' })
  @ApiResponse({ status: 404, description: 'Transaksi tidak ditemukan' })
  getTracking(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.transactionsService.getTracking(id, req.user.id);
  }

  @Patch(':id/participants/:userId/approve')
  @ApiOperation({ summary: 'Setujui pembayaran peserta' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiParam({ name: 'userId', description: 'ID peserta yang pembayarannya disetujui', example: 3 })
  @ApiResponse({ status: 200, description: 'Pembayaran berhasil disetujui' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat menyetujui' })
  approvePayment(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: any,
  ) {
    return this.transactionsService.approvePayment(id, userId, req.user.id);
  }

  @Patch(':id/participants/:userId/reject')
  @ApiOperation({ summary: 'Tolak pembayaran peserta' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiParam({ name: 'userId', description: 'ID peserta yang pembayarannya ditolak', example: 3 })
  @ApiResponse({ status: 200, description: 'Pembayaran berhasil ditolak' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat menolak' })
  rejectPayment(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: PaymentActionDto,
    @Request() req: any,
  ) {
    return this.transactionsService.rejectPayment(id, userId, req.user.id, dto);
  }

  @Post(':id/remind/:userId')
  @ApiOperation({ summary: 'Kirim pengingat pembayaran ke peserta via WhatsApp' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiParam({ name: 'userId', description: 'ID peserta yang akan diingatkan', example: 3 })
  @ApiResponse({ status: 201, description: 'Pengingat berhasil dikirim' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat mengirim pengingat' })
  sendReminder(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: any,
  ) {
    return this.transactionsService.sendReminder(id, userId, req.user.id);
  }

  @Post(':id/share')
  @ApiOperation({ summary: 'Bagikan ringkasan transaksi ke WhatsApp semua peserta' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 201, description: 'Transaksi berhasil dibagikan' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat membagikan' })
  shareToWhatsApp(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.transactionsService.shareToWhatsApp(id, req.user.id);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Tandai transaksi sebagai selesai' })
  @ApiParam({ name: 'id', description: 'ID transaksi', example: 1 })
  @ApiResponse({ status: 201, description: 'Transaksi berhasil diselesaikan' })
  @ApiResponse({ status: 403, description: 'Hanya pemilik transaksi yang dapat menyelesaikan' })
  completeTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.transactionsService.completeTransaction(id, req.user.id);
  }
}

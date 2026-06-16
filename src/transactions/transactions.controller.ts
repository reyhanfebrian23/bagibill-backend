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
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { AssignItemsDto } from './dto/assign-items.dto';
import { PaymentActionDto } from './dto/payment-action.dto';

@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  create(@Body() dto: CreateTransactionDto, @Request() req: any) {
    return this.transactionsService.create(dto, req.user.id);
  }

  @Get()
  getDashboard(@Request() req: any) {
    return this.transactionsService.getDashboard(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.transactionsService.findOne(id, req.user.id);
  }

  @Post(':id/participants')
  addParticipants(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddParticipantsDto,
    @Request() req: any,
  ) {
    return this.transactionsService.addParticipants(id, dto, req.user.id);
  }

  @Post(':id/assign-items')
  assignItems(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignItemsDto,
    @Request() req: any,
  ) {
    return this.transactionsService.assignItems(id, dto, req.user.id);
  }

  @Get(':id/tracking')
  getTracking(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.transactionsService.getTracking(id, req.user.id);
  }

  @Patch(':id/participants/:userId/approve')
  approvePayment(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: any,
  ) {
    return this.transactionsService.approvePayment(id, userId, req.user.id);
  }

  @Patch(':id/participants/:userId/reject')
  rejectPayment(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: PaymentActionDto,
    @Request() req: any,
  ) {
    return this.transactionsService.rejectPayment(id, userId, req.user.id, dto);
  }

  @Post(':id/remind/:userId')
  sendReminder(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Request() req: any,
  ) {
    return this.transactionsService.sendReminder(id, userId, req.user.id);
  }

  @Post(':id/share')
  shareToWhatsApp(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.transactionsService.shareToWhatsApp(id, req.user.id);
  }

  @Post(':id/complete')
  completeTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    return this.transactionsService.completeTransaction(id, req.user.id);
  }
}

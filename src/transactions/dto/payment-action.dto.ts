import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PaymentActionDto {
  @ApiPropertyOptional({ description: 'Alasan penolakan pembayaran', example: 'Bukti transfer tidak jelas' })
  @IsOptional()
  @IsString()
  reason?: string;
}

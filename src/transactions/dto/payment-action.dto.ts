import { IsOptional, IsString } from 'class-validator';

export class PaymentActionDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

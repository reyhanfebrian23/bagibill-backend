import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'Nomor WhatsApp (hanya angka)', example: '08123456789' })
  @IsString()
  @Matches(/^[0-9]+$/)
  whatsapp_number: string;

  @ApiProperty({ description: 'Password akun', example: 'password123' })
  @IsString()
  password: string;
}

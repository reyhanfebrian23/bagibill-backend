import { IsEmail, IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'Nama lengkap pengguna', example: 'Budi Santoso' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Alamat email pengguna', example: 'budi@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Nomor WhatsApp (hanya angka)', example: '08123456789' })
  @IsString()
  @Matches(/^[0-9]+$/)
  whatsapp_number: string;

  @ApiProperty({ description: 'Password minimal 6 karakter', example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}

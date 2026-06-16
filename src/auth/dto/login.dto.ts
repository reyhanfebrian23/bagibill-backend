import { IsString, Matches } from 'class-validator';

export class LoginDto {
  @IsString()
  @Matches(/^[0-9]+$/)
  whatsappNumber: string;

  @IsString()
  password: string;
}

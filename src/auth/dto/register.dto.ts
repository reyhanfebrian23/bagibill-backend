import { IsEmail, IsString, MinLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @Matches(/^[0-9]+$/)
  whatsappNumber: string;

  @IsString()
  @MinLength(6)
  password: string;
}

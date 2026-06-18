import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { AuthService } from './auth.service';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login dengan nomor WhatsApp dan password' })
  @ApiResponse({ status: 200, description: 'Login berhasil, mengembalikan access token' })
  @ApiResponse({ status: 401, description: 'Nomor WhatsApp atau password salah' })
  login(@Body() payload: LoginDto) {
    return this.authService.login(payload);
  }

  @Post('register')
  @ApiOperation({ summary: 'Daftarkan akun pengguna baru' })
  @ApiResponse({ status: 201, description: 'Registrasi berhasil' })
  @ApiResponse({ status: 409, description: 'Nomor WhatsApp atau email sudah terdaftar' })
  register(@Body() payload: RegisterDto) {
    return this.authService.register(payload);
  }
}

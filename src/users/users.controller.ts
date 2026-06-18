import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('search')
  @ApiOperation({ summary: 'Cari pengguna berdasarkan nama atau nomor WhatsApp' })
  @ApiQuery({ name: 'q', required: false, description: 'Kata kunci pencarian (nama / nomor WhatsApp)', example: 'Budi' })
  @ApiResponse({ status: 200, description: 'Daftar pengguna yang cocok' })
  @ApiResponse({ status: 401, description: 'Unauthorized — token tidak valid atau tidak ada' })
  search(@Query('q') query: string) {
    return this.usersService.search(query ?? '');
  }
}

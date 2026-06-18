import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async login(payload: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { whatsappNumber: payload.whatsapp_number },
    });

    if (!user) {
      throw new UnauthorizedException('Nomor WhatsApp atau password salah');
    }

    const isMatch = await bcrypt.compare(payload.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Nomor WhatsApp atau password salah');
    }

    const jwtPayload: JwtPayload = {
      sub: user.id,
      uuid: user.uuid,
      whatsappNumber: user.whatsappNumber,
    };

    const accessToken = await this.jwtService.signAsync(jwtPayload);

    return {
      access_token: accessToken,
      user: {
        uuid: user.uuid,
        name: user.name,
        whatsappNumber: user.whatsappNumber,
        avatar: user.avatar,
      },
    };
  }

  async register(payload: RegisterDto) {
    const emailExists = await this.userRepository.findOne({
      where: { email: payload.email },
    });

    if (emailExists) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const whatsappExists = await this.userRepository.findOne({
      where: { whatsappNumber: payload.whatsapp_number },
    });

    if (whatsappExists) {
      throw new ConflictException('Nomor WhatsApp sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = this.userRepository.create({
      name: payload.name,
      email: payload.email,
      whatsappNumber: payload.whatsapp_number,
      password: hashedPassword,
    });

    await this.userRepository.save(user);

    return {
      message: 'Akun berhasil didaftarkan',
      user: {
        uuid: user.uuid,
        name: user.name,
        email: user.email,
        whatsappNumber: user.whatsappNumber,
      },
    };
  }
}

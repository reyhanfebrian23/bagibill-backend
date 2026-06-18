import { IsArray, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddParticipantsDto {
  @ApiProperty({ description: 'Daftar ID pengguna yang akan ditambahkan sebagai peserta', example: [2, 3, 5], type: [Number] })
  @IsArray()
  @IsNumber({}, { each: true })
  user_ids: number[];
}

import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTransactionItemDto {
  @ApiProperty({ description: 'Nama item', example: 'Nasi Goreng' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Harga satuan item (Rupiah)', example: 25000 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Jumlah item', example: 2 })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateTransactionDto {
  @ApiProperty({ description: 'Judul transaksi', example: 'Makan Siang Kantor' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Tanggal transaksi (ISO 8601)', example: '2026-06-18' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ description: 'Persentase pajak (0–100)', example: 11 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  tax_percentage?: number;

  @ApiPropertyOptional({ description: 'URL foto struk', example: 'https://example.com/receipt.jpg' })
  @IsOptional()
  @IsString()
  receipt_url?: string;

  @ApiPropertyOptional({ description: 'Catatan tambahan', example: 'Bayar pakai kas tim' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Daftar item dalam transaksi', type: [CreateTransactionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionItemDto)
  items: CreateTransactionItemDto[];
}

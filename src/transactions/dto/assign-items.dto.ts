import { Type } from 'class-transformer';
import { IsArray, IsNumber, Min, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignmentEntryDto {
  @ApiProperty({ description: 'ID item transaksi', example: 1 })
  @IsNumber()
  transaction_item_id: number;

  @ApiProperty({ description: 'ID pengguna yang dikenai item ini', example: 3 })
  @IsNumber()
  user_id: number;

  @ApiProperty({ description: 'Jumlah tagihan yang dibebankan ke pengguna (Rupiah)', example: 12500 })
  @IsNumber()
  @Min(0)
  amount: number;
}

export class AssignItemsDto {
  @ApiProperty({ description: 'Daftar penugasan item ke pengguna', type: [AssignmentEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssignmentEntryDto)
  assignments: AssignmentEntryDto[];
}

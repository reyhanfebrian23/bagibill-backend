import { IsArray, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class BlastRecipientDto {
  @ApiProperty({
    description: 'The recipient phone number (e.g. 0812xxx or +62812xxx)',
    example: '08123456789',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({
    description: 'The personalized text message content',
    example: 'Halo Budi! Tagihan Anda bulan ini sebesar Rp 50.000.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class BlastDto {
  @ApiProperty({
    description: 'Array of recipients with personalized messages',
    type: [BlastRecipientDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlastRecipientDto)
  recipients: BlastRecipientDto[];
}

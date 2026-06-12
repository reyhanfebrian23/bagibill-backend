import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({
    description: 'The recipient phone number (e.g. 0812xxx or +62812xxx)',
    example: '08123456789',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({
    description: 'The text message to send',
    example: 'Halo, ini adalah pesan tes dari server!',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}

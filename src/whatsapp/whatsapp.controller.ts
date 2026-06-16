import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { SendMessageDto } from './dtos/send-message.dto';
import { BlastDto } from './dtos/blast.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('WhatsApp')
@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('status')
  @ApiOperation({ summary: 'Get WhatsApp connection status' })
  @ApiResponse({ status: 200, description: 'Return connection status' })
  getStatus() {
    return this.whatsappService.getStatus();
  }

  @Get('qr_code')
  @ApiOperation({ summary: 'Generate and print QR Code to terminal on demand' })
  @ApiResponse({ status: 200, description: 'QR Code printing status and string' })
  getQrCode() {
    return this.whatsappService.printQrCode();
  }

  @Post('send_message')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a single text message' })
  @ApiResponse({ status: 200, description: 'Message sent successfully' })
  @ApiResponse({ status: 500, description: 'Failed to send message' })
  async sendMessage(@Body() sendMessageDto: SendMessageDto) {
    await this.whatsappService.sendMessage(sendMessageDto.to, sendMessageDto.message);
    return {
      status: 'success',
      message: `Message successfully sent to ${sendMessageDto.to}`,
    };
  }

  @Post('blast')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Blast personalized messages to multiple numbers' })
  @ApiResponse({ status: 200, description: 'Blast operation completed' })
  @ApiResponse({ status: 500, description: 'Failed to complete blast operation' })
  async blast(@Body() blastDto: BlastDto) {
    const results = await this.whatsappService.blastMessages(blastDto.recipients);
    return {
      status: 'success',
      message: `Blast completed. Total recipients: ${blastDto.recipients.length}`,
      results,
    };
  }
}

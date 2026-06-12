import { Controller, Post, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { OcrService } from './ocr.service';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('OCR & Receipt')
@Controller('ocr')
export class OcrController {
  constructor(private readonly ocrService: OcrService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a receipt image and extract items using AI' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Receipt image file (JPEG, PNG, etc.)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({ status: 200, description: 'Receipt processed and items extracted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or missing file' })
  async uploadReceipt(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required. Please upload a receipt image.');
    }

    try {
      const items = await this.ocrService.parseReceiptImage(file.buffer, file.mimetype);

      return {
        status: 'success',
        filename: file.originalname,
        size_bytes: file.size,
        items: items,
      };
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class OcrService {
  private readonly logger = new Logger(OcrService.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor() {
    this.initializeClient();
  }

  private initializeClient() {
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (geminiApiKey) {
      this.genAI = new GoogleGenerativeAI(geminiApiKey);
      this.logger.log('Gemini API client initialized successfully.');
    } else {
      this.logger.warn('GEMINI_API_KEY is not set. OcrService will run in SIMULATION mode.');
    }
  }

  async parseReceiptImage(fileBuffer: Buffer, mimeType: string): Promise<any> {
    if (!this.genAI) {
      this.logger.log('[Simulation] Parsing receipt image using simulated AI...');
      return [
        { name: 'COCA COLA CAN 330ML', qty: 1, price: 12000 },
        { name: 'INDOMIE GORENG SPESIAL', qty: 3, price: 3500 },
        { name: 'TARO NET RUMPUT LAUT', qty: 2, price: 6000 },
      ];
    }

    try {
      this.logger.log('Sending receipt image directly to Gemini API for multimodal extraction...');

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: { responseMimeType: 'application/json' },
      });

      const imagePart = {
        inlineData: {
          data: fileBuffer.toString('base64'),
          mimeType: mimeType,
        },
      };

      const prompt = `
        Anda adalah AI multimodal spesialis OCR struk belanja dengan fokus pada akurasi tinggi.

        Tugas:
        Analisis gambar struk yang diberikan dan ekstrak SEMUA item barang yang dibeli ke dalam format JSON array.

        Aturan ekstraksi:

        1. Hanya ekstrak BARIS ITEM PRODUK.
        2. Jangan masukkan:
          - Subtotal
          - Total
          - Grand Total
          - Diskon
          - Voucher
          - Pajak (PPN)
          - Service Charge
          - Pembayaran
          - Kembalian
          - Informasi toko
          - Tanggal
          - Nomor transaksi
          - Informasi kasir

        3. Untuk setiap item, hasilkan:
          - name: nama produk yang terbaca pada struk
          - qty: jumlah barang yang dibeli (integer)
          - price: harga SATUAN barang (integer tanpa titik, koma, atau simbol mata uang)

        4. Jika struk menampilkan:
          - "2 x 15.000 = 30.000"
            maka hasil:
            {
              "name": "...",
              "qty": 2,
              "price": 15000
            }

        5. Jika hanya ditemukan total item tanpa format perkalian:
          - Asumsikan qty = 1
          - price = nilai harga yang tertera

        6. Jika nama barang terpotong atau tidak lengkap:
          - Pertahankan teks persis seperti yang terlihat pada struk.
          - Jangan mengarang atau memperbaiki nama produk.

        7. Jika ada item yang tidak dapat dibaca dengan yakin:
          - Tetap ekstrak jika sebagian besar teks masih dapat dikenali.
          - Jangan menambahkan item yang tidak terlihat pada gambar.

        8. Pastikan seluruh angka dikembalikan sebagai NUMBER, bukan string.

        9. Verifikasi hasil sebelum mengembalikan:
          - Tidak ada subtotal, diskon, pajak, atau total yang masuk sebagai item.
          - Semua item memiliki name, qty, dan price.
          - JSON valid dan dapat diparse.

        Format output WAJIB:

        [
          {
            "name": "NAMA PRODUK",
            "qty": 1,
            "price": 12000
          }
        ]

        PENTING:
        - Kembalikan HANYA JSON array yang valid.
        - Jangan gunakan markdown.
        - Jangan gunakan backticks.
        - Jangan tambahkan penjelasan, komentar, atau teks apa pun selain JSON array.
      `;

      const result = await model.generateContent([prompt, imagePart]);
      const responseText = result.response.text().trim();

      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();

      return JSON.parse(cleanJson);
    } catch (err) {
      this.logger.error(`Error during Gemini receipt parsing: ${err.message}`);
      throw new Error(`Parsing receipt image failed: ${err.message}`);
    }
  }
}

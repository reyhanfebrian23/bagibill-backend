import { Injectable, OnModuleInit, Logger, OnModuleDestroy } from '@nestjs/common';
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  WASocket,
  downloadContentFromMessage,
  proto,
} from '@whiskeysockets/baileys';
import * as path from 'path';
import * as fs from 'fs';
import pino from 'pino';
import * as qrcode from 'qrcode-terminal';

@Injectable()
export class WhatsappService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WhatsappService.name);
  private sock: WASocket | null = null;
  private isConnected = false;
  private qrCodeString = '';
  private sessionDir = path.join(process.cwd(), 'sessions/whatsapp-session');
  private mediaDir = path.join(process.cwd(), 'uploads/whatsapp');

  async onModuleInit() {
    if (!fs.existsSync(this.mediaDir)) {
      fs.mkdirSync(this.mediaDir, { recursive: true });
    }
    await this.connectToWhatsApp();
  }

  onModuleDestroy() {
    if (this.sock) {
      this.sock.ev.removeAllListeners('connection.update');
      this.sock.ev.removeAllListeners('creds.update');
      this.sock.ev.removeAllListeners('messages.upsert');
    }
  }

  private async connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState(this.sessionDir);

    this.sock = makeWASocket({
      auth: state,
      printQRInTerminal: false, 
      logger: pino({ level: 'silent' }),
    });

    this.sock.ev.on('creds.update', saveCreds);

    this.sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.qrCodeString = qr;
        this.logger.log('New QR Code generated. Fetch it via /whatsapp/qr_code to print.');
      }

      if (connection === 'close') {
        this.isConnected = false;
        this.qrCodeString = '';
        const shouldReconnect =
          (lastDisconnect?.error as any)?.output?.statusCode !==
          DisconnectReason.loggedOut;
        
        this.logger.warn(
          `Connection closed due to: ${lastDisconnect?.error?.message || 'unknown'}. Reconnecting: ${shouldReconnect}`,
        );

        if (shouldReconnect) {
          this.connectToWhatsApp();
        } else {
          this.logger.error('Logged out of WhatsApp. You need to delete the session directory and scan QR again.');
          try {
            fs.rmSync(this.sessionDir, { recursive: true, force: true });
          } catch (e) {
            // this.logger.error('Failed to clean session folder:', e.message);
             const errorMessage = e instanceof Error ? e.message : String(e);

            this.logger.error(
              `Failed to clean session folder: ${errorMessage}`,
            );
          }
          this.connectToWhatsApp();
        }
      } else if (connection === 'open') {
        this.isConnected = true;
        this.qrCodeString = '';
        this.logger.log('WhatsApp connection successfully opened!');
      }
    });

    this.sock.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          if (!msg.key.fromMe) {
            await this.handleIncomingMessage(msg);
          }
        }
      }
    });
  }

  private async handleIncomingMessage(msg: proto.IWebMessageInfo) {
    const sender = msg.key?.remoteJid || 'unknown';
    const messageContent = msg.message;

    if (!messageContent) return;

    const messageType = Object.keys(messageContent)[0];
    const senderName = msg.pushName || 'User';

    this.logger.log(`Incoming message from ${senderName} (${sender}): Type = ${messageType}`);

    if (messageType === 'conversation' || messageType === 'extendedTextMessage') {
      const text = messageContent.conversation || messageContent.extendedTextMessage?.text || '';
      this.logger.log(`Text message: "${text}"`);
    } else if (messageType === 'imageMessage') {
      const imageMessage = messageContent.imageMessage;
      if (!imageMessage) return;
      const caption = imageMessage.caption || '';
      this.logger.log(`Image message received! Caption: "${caption}"`);

      try {
        const stream = await downloadContentFromMessage(imageMessage, 'image');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
          buffer = Buffer.concat([buffer, chunk]);
        }

        const fileName = `${Date.now()}_incoming.jpg`;
        const filePath = path.join(this.mediaDir, fileName);
        fs.writeFileSync(filePath, buffer);

        this.logger.log(`Saved incoming image to: ${filePath}`);
        
        await this.sendMessage(
          sender,
          `Halo ${senderName}! Gambar Anda berhasil diterima dan disimpan. Terima kasih!`,
        );
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
          this.logger.error(
            'Failed to download incoming image:',
            errorMessage,
          );
      }
    }
  }

  private formatJid(phone: string): string {
    if (phone.endsWith('@s.whatsapp.net')) {
      return phone;
    }
    let cleanNumber = phone.replace(/\D/g, ''); 
    if (cleanNumber.startsWith('0')) {
      cleanNumber = '62' + cleanNumber.substring(1);
    }
    return `${cleanNumber}@s.whatsapp.net`;
  }

  getStatus() {
    return {
      connected: this.isConnected,
      qr_needed: !this.isConnected && this.qrCodeString !== '',
      qr_string: this.isConnected ? null : this.qrCodeString,
    };
  }

  printQrCode() {
    if (this.isConnected) {
      return {
        status: 'already_connected',
        message: 'WhatsApp is already connected.',
        qr_code: null,
      };
    }
    if (!this.qrCodeString) {
      return {
        status: 'not_ready',
        message: 'QR code is not generated yet, please wait or check server logs.',
        qr_code: null,
      };
    }
    this.logger.log('Printing QR Code in terminal on demand:');
    qrcode.generate(this.qrCodeString, { small: true });
    return {
      status: 'success',
      message: 'QR Code printed successfully in the terminal.',
      qr_code: this.qrCodeString,
    };
  }

  
  async sendMessage(to: string, text: string) {
    if (!this.sock || !this.isConnected) {
      throw new Error('WhatsApp client is not connected.');
    }
    const jid = this.formatJid(to);
    return await this.sock.sendMessage(jid, { text });
  }

  // Blast messages to multiple numbers
  async blastMessages(recipients: Array<{ to: string; message: string }>) {
    const results: Array<{ recipient: string; status: string; error?: string }> = [];

    for (const rec of recipients) {
      try {
        await this.sendMessage(rec.to, rec.message);
        results.push({ recipient: rec.to, status: 'success' });

        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : String(err);

        this.logger.error(
          `Failed to send blast to ${rec.to}: ${errorMessage}`,
        );

        results.push({
          recipient: rec.to,
          status: 'failed',
          error: errorMessage,
        });
      }
    }

    return results;
  }
}

import { Injectable } from '@nestjs/common';
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'crypto';
import { IEncryptionService } from './interfaces/encryption-service.interface';

@Injectable()
export class EncryptionService implements IEncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;

  constructor() {
    const encryptionKey = process.env.WALLET_ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error('WALLET_ENCRYPTION_KEY environment variable is required');
    }

    this.key = createHash('sha256').update(encryptionKey).digest();
  }

  encrypt(plainText: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv(this.algorithm, this.key, iv);
    const encrypted = Buffer.concat([
      cipher.update(plainText, 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();

    return [
      iv.toString('base64'),
      authTag.toString('base64'),
      encrypted.toString('base64'),
    ].join(':');
  }

  decrypt(encryptedText: string): string {
    const [ivValue, authTagValue, encryptedValue] = encryptedText.split(':');
    if (!ivValue || !authTagValue || !encryptedValue) {
      throw new Error('Invalid encrypted payload');
    }

    const decipher = createDecipheriv(
      this.algorithm,
      this.key,
      Buffer.from(ivValue, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(authTagValue, 'base64'));

    return Buffer.concat([
      decipher.update(Buffer.from(encryptedValue, 'base64')),
      decipher.final(),
    ]).toString('utf8');
  }
}

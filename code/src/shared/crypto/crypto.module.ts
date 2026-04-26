import { Module } from '@nestjs/common';
import { EncryptionService } from './encryption.service';
import { ENCRYPTION_SERVICE } from './interfaces/encryption-service.interface';

@Module({
  providers: [{ provide: ENCRYPTION_SERVICE, useClass: EncryptionService }],
  exports: [ENCRYPTION_SERVICE],
})
export class CryptoModule {}

export const ENCRYPTION_SERVICE = Symbol('ENCRYPTION_SERVICE');

export interface IEncryptionService {
  encrypt(plainText: string): string;
  decrypt(encryptedText: string): string;
}

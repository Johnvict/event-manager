import * as argon2 from 'argon2';
import * as bcrypt from 'bcryptjs';
import { AES, enc } from 'crypto-js';
import { CONFIG } from 'src/main';

export enum HashType {
  BCRYPT = 0,
  ARGON = 1,
}

export class CryptoUtils {
  static encrypt(value: string): string {
    return AES.encrypt(value, CONFIG.ENCRYPTION_SECRET).toString();
  }

  static decrypt(value: string): string {
    return AES.decrypt(value, CONFIG.ENCRYPTION_SECRET).toString(enc.Utf8);
  }

  static async hash(value: string, algorithm: HashType): Promise<string> {
    return HashType.BCRYPT === algorithm
      ? bcrypt.hash(value, 12)
      : argon2.hash(value);
  }

  static async isValid(
    providedValue: string,
    existingValue: string,
    algorithm: HashType,
  ): Promise<boolean> {
    return HashType.BCRYPT === algorithm
      ? bcrypt.compare(providedValue, existingValue)
      : argon2.verify(existingValue, providedValue);
  }
}

import { Types } from 'mongoose';
import { ENV_TYPE } from '../constants/constants';

export class Helpers {
  static generateNumericCode(APP_ENV = ENV_TYPE.DEV, length = 6) {
    if (APP_ENV === ENV_TYPE.DEV) return '123456';

    const charset = '0123456789';
    let returnValue = '';
    for (let i = 0, n = charset.length; i < length; ++i) {
      returnValue += charset.charAt(Math.floor(Math.random() * n));
    }
    return returnValue;
  }

  static addIdWithoutDuplicates(
    array: Types.ObjectId[],
    item: Types.ObjectId,
  ): Types.ObjectId[] {
    if (!array.includes(item)) {
      return [...array, item];
    }
    return array;
  }

  static generateAlphaNumericCode(length = 6) {
    const charset = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let returnValue = '';
    for (let i = 0, n = charset.length; i < length; ++i) {
      returnValue += charset.charAt(Math.floor(Math.random() * n));
    }
    return returnValue;
  }

  static generateAlphaCode(length = 6) {
    const charset = 'abcdefghjklmnpqrstuvwxyz';
    let returnValue = '';
    for (let i = 0, n = charset.length; i < length; ++i) {
      returnValue += charset.charAt(Math.floor(Math.random() * n));
    }
    return returnValue;
  }

  static generate(): string {
    let code = Helpers.generateAlphaCode(7).toUpperCase();
    code += Helpers.generateNumericCode(ENV_TYPE.PROD, 2);

    // add dash between every 3 characters
    code = `${code.slice(0, 3)}-${code.slice(3, 6)}-${code.slice(6, 9)}`;
    return code;
  }

  static objectToString(obj: Record<string, unknown>) {
    if (!obj) return '';
    return Object.entries(obj)
      .map(([key, value]) => `${key} "${value}"`)
      .join(', ');
  }
}

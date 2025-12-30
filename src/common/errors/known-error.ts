import { GraphQLError } from 'graphql';
import { ErrorCode, ErrorMessages } from './error-codes';

export class KnownError extends Error {
  private updatedMessage: string;
  constructor(
    public readonly code: keyof typeof ErrorCode,
    message?: string,
  ) {
    super(message || ErrorMessages[code]);
    this.updatedMessage = message || ErrorMessages[code];
    this.throwGraphqlError();
  }

  throwGraphqlError() {
    throw new GraphQLError(this.updatedMessage, {
      extensions: {
        code: this.code,
      },
    });
  }

  /**
   * Check if data is not found and throw an error
   *
   * @param data The data to check if it is not found
   * @param errorCode keyof typeof ErrorCode = ErrorCode.NOT_FOUND
   * @param message String message to display if data is not found
   */
  static ifNotFound<T>(
    data: T,
    errorCode: keyof typeof ErrorCode = ErrorCode.NOT_FOUND,
    message?: string,
  ) {
    if (
      !data ||
      (Array.isArray(data) && !data.length) ||
      Object.keys(data).length === 0
    ) {
      throw new KnownError(errorCode, message);
    }
  }

  static ifFound<T>(
    data: T,
    message?: string,
    errorCode: keyof typeof ErrorCode = ErrorCode.DUPLICATE,
  ) {
    if (data) {
      throw new KnownError(errorCode, message);
    }
  }

  static dbError(fieldName: string, errorCode: number, message?: string) {
    switch (errorCode) {
      case 11000:
        throw new KnownError(
          ErrorCode.DUPLICATE,
          message || `${fieldName} is already taken`,
        );
      default:
        throw new KnownError(ErrorCode.INTERNAL_ERROR, message);
    }
  }
}

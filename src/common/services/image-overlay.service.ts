import { Injectable } from '@nestjs/common';
import { IvGeneratorType, QrCodePosition } from '../interfaces/global.type';
import { overlayQROnInvitationBuffer } from '../utils/image-overlay.util';
import { AwsS3Service } from './aws-s3.service';

@Injectable()
export class ImageOverlayService {
  constructor(private readonly awsS3Service: AwsS3Service) {}

  /**
   * Overlay QR code on top of e-invitation image
   */
  async generate(
    qrCodeData: { buffer: ArrayBuffer },
    qrCodePosition: QrCodePosition,
    fileName: string,
    guestName?: string,
  ): Promise<IvGeneratorType> {
    try {
      const isPrintCopy = qrCodePosition === 'bottom-right';
      const name = isPrintCopy ? fileName : guestName;
      const imageBuffer = await overlayQROnInvitationBuffer(
        qrCodeData,
        qrCodePosition,
        name,
      );

      if (isPrintCopy)
        return {
          fileBuffer: imageBuffer.buffer,
          contentType: 'image/png',
          fileName: `${name}.png`,
        };

      return await this.awsS3Service.upload(imageBuffer, fileName);
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
  }

  delete(fileUrl: string) {
    return this.awsS3Service.delete(fileUrl);
  }
}

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import sharp from 'sharp';
import { QrCodePosition } from '../interfaces/global.type';
import { addNameToInvitationBuffer } from './handwritten-text.util';

export async function overlayQROnInvitationBuffer(
  qrCodeData: { buffer: ArrayBuffer },
  position: QrCodePosition = 'bottom-center',
  name: string,
): Promise<{ buffer: Buffer } | undefined> {
  const margin = 0;
  const qrSize = position === 'bottom-center' ? 260 : 280;
  const quality = position === 'bottom-center' ? 50 : 100;
  const shouldReduceQuality = position === 'bottom-center'; // reduce quality for e-copy but not print copy

  try {
    const projectRoot = process.cwd();
    const invitationPath = path.join(
      projectRoot,
      'assets',
      position === 'bottom-center' ? 'e-invitation.jpg' : 'p-invitation.jpg',
    );

    // Get invitation image dimensions from buffer
    const invitationImage = sharp(invitationPath);
    const { width: invWidth, height: invHeight } =
      await invitationImage.metadata();

    if (!invWidth || !invHeight) {
      throw new Error('Could not get invitation image dimensions');
    }

    // Resize QR code
    const resizedQR = await sharp(qrCodeData.buffer)
      .resize(qrSize, qrSize, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toBuffer();

    // Calculate position
    let top: number, left: number;

    switch (position) {
      case 'top-left':
        top = margin;
        left = margin;
        break;
      case 'top-right':
        top = margin;
        left = invWidth - qrSize - margin;
        break;
      case 'bottom-left':
        top = invHeight - qrSize - margin;
        left = margin;
        break;
      case 'bottom-right':
        top = 1597;
        left = 1699;
        break;
      case 'center':
        top = Math.floor((invHeight - qrSize) / 2);
        left = Math.floor((invWidth - qrSize) / 2);
        break;
      case 'bottom-center':
        top = 2222;
        left = 798;
        break;
      default:
        top = invHeight - qrSize - margin;
        left = invWidth - qrSize - margin;
    }

    // Create composite image with QR code

    // If name is provided and position is bottom-center, add the name
    if (name && position === 'bottom-center') {
      let resultBuffer = await invitationImage
        .composite([
          {
            input: resizedQR,
            top,
            left,
          },
        ])
        .jpeg({ quality })
        .toBuffer();
      resultBuffer = await addNameToInvitationBuffer(
        name,
        resultBuffer,
        shouldReduceQuality,
      );

      return { buffer: resultBuffer };
    } else {
      const outputPath = path.join(projectRoot, 'output', `${name}.png`);

      // Ensure output directory exists
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      const _resultBuffer = await invitationImage
        .composite([
          {
            input: resizedQR,
            top,
            left,
          },
        ])
        .jpeg({ quality })
        .toFile(outputPath);
    }
  } catch (error) {
    console.error('❌ Error overlaying QR code on buffer:', error);
    throw error;
  }
}

import { existsSync, readdirSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import sharp from 'sharp';

export interface HandwrittenTextOptions {
  text: string;
  imagePath: string;
  outputPath: string;
  position: {
    startLeft: number;
    endLeft: number;
    startTop: number;
    endBottom: number;
  };
  fontSize?: number;
  fontColor?: string;
  fontPath?: string;
}

/**
 * Add handwritten text to image using local font file
 */
export async function addHandwrittenText(
  options: HandwrittenTextOptions,
): Promise<string> {
  const {
    text,
    imagePath,
    outputPath,
    position,
    fontSize = 60,
    fontColor = '#2d5016', // Dark green to match invitation
  } = options;

  // Determine font path based on environment
  const isDocker =
    process.env.DOCKER_ENV === 'true' || existsSync('/.dockerenv');
  const fontPath = isDocker
    ? '/usr/local/share/fonts/DancingScript-Regular.ttf'
    : path.join(process.cwd(), 'assets/fonts/DancingScript-Regular.ttf');
  if (isDocker) {
    try {
      const _files = readdirSync('/usr/local/share/fonts/');
    } catch (e) {
      console.log(`   Could not read directory: ${e.message}`);
    }
  }
  try {
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    const _fontExists = await fs
      .access(fontPath)
      .then(() => true)
      .catch(() => false);

    // Read font file and encode to base64
    const fontBuffer = await fs.readFile(fontPath);
    const fontBase64 = fontBuffer.toString('base64');
    const fontExtension = path.extname(fontPath).toLowerCase();
    const mimeType =
      fontExtension === '.woff'
        ? 'font/woff'
        : fontExtension === '.woff2'
          ? 'font/woff2'
          : 'font/truetype';

    const fontFormat =
      fontExtension === '.ttf' ? 'truetype' : fontExtension.slice(1);
    // Create SVG with embedded font
    const svgText = `<svg width="${position.endLeft - position.startLeft}" height="${position.endBottom - position.startTop}">
          <defs>
            <style>
              @font-face {
                font-family: 'CustomDancingScript';
                src: url('data:${mimeType};base64,${fontBase64}') format('${fontFormat}');
              }
              .handwritten {
                font-family: 'CustomDancingScript', 'Dancing Script', cursive;
                font-size: ${fontSize}px;
                fill: ${fontColor};
                text-anchor: middle;
                dominant-baseline: middle;
                font-weight: bold;
              }
            </style>
          </defs>
          <text x="50%" y="50%" class="handwritten">${text}</text>
        </svg>`;

    // Convert SVG to buffer
    const textBuffer = Buffer.from(svgText);

    // Load image and add text overlay
    await sharp(imagePath)
      .composite([
        {
          input: textBuffer,
          top: position.startTop,
          left: position.startLeft,
        },
      ])
      .jpeg({ quality: 100 })
      .toFile(outputPath);

    console.log(`✅ Added handwritten text "${text}" to: ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error('❌ Error adding handwritten text:', error);
    throw error;
  }
}

/**
 * Add name to specific invitation position and return as Buffer
 */
export async function addNameToInvitationBuffer(
  name: string,
  imageBuffer: Buffer,
  shouldReduceQuality = false,
): Promise<Buffer> {
  return addHandwrittenTextToBuffer(
    {
      text: name,
      imageBuffer,
      position: {
        startLeft: 430,
        endLeft: 1357,
        startTop: 645,
        endBottom: 707,
      },
      fontSize: 48,
      fontColor: '#2d5016', // Dark green to match your invitation
    },
    shouldReduceQuality,
  );
}

/**
 * Add handwritten text to image buffer using local font file
 */
export async function addHandwrittenTextToBuffer(
  options: Omit<HandwrittenTextOptions, 'imagePath' | 'outputPath'> & {
    imageBuffer: Buffer;
  },
  shouldReduceQuality = false,
): Promise<Buffer> {
  const {
    text,
    imageBuffer,
    position,
    fontSize = 60,
    fontColor = '#2d5016', // Dark green to match invitation
  } = options;

  // Determine font path based on environment
  const isDocker =
    process.env.DOCKER_ENV === 'true' || existsSync('/.dockerenv');
  const fontPath = isDocker
    ? '/usr/local/share/fonts/DancingScript-Regular.ttf'
    : path.join(process.cwd(), 'assets/fonts/DancingScript-Regular.ttf');

  if (isDocker) {
    try {
      const _files = readdirSync('/usr/local/share/fonts/');
    } catch (e) {
      console.log(`   Could not read directory: ${e.message}`);
    }
  }

  try {
    // Check if font file exists
    const _fontExists = await fs
      .access(fontPath)
      .then(() => true)
      .catch(() => false);

    // Read font file and encode to base64
    const fontBuffer = await fs.readFile(fontPath);
    const fontBase64 = fontBuffer.toString('base64');
    const fontExtension = path.extname(fontPath).toLowerCase();
    const mimeType =
      fontExtension === '.woff'
        ? 'font/woff'
        : fontExtension === '.woff2'
          ? 'font/woff2'
          : 'font/truetype';

    const fontFormat =
      fontExtension === '.ttf' ? 'truetype' : fontExtension.slice(1);
    // Create SVG with embedded font
    const svgText = `<svg width="${position.endLeft - position.startLeft}" height="${position.endBottom - position.startTop}">
          <defs>
            <style>
              @font-face {
                font-family: 'CustomDancingScript';
                src: url('data:${mimeType};base64,${fontBase64}') format('${fontFormat}');
              }
              .handwritten {
                font-family: 'CustomDancingScript', 'Dancing Script', cursive;
                font-size: ${fontSize}px;
                fill: ${fontColor};
                text-anchor: middle;
                dominant-baseline: middle;
                font-weight: bold;
              }
            </style>
          </defs>
          <text x="50%" y="50%" class="handwritten">${text}</text>
        </svg>`;

    // Convert SVG to buffer
    const textBuffer = Buffer.from(svgText);

    // Load image buffer and add text overlay, return as buffer
    const resultBuffer = await sharp(imageBuffer)
      .composite([
        {
          input: textBuffer,
          top: position.startTop,
          left: position.startLeft,
        },
      ])
      .jpeg({ quality: shouldReduceQuality ? 70 : 100 })
      .toBuffer();

    return resultBuffer;
  } catch (error) {
    console.error('❌ Error adding handwritten text to buffer:', error);
    throw error;
  }
}

/**
 * Add name to specific invitation position
 */
export async function addNameToInvitation(
  name: string,
  imagePath: string,
  outputPath: string,
  _customFontPath?: string,
): Promise<string> {
  return addHandwrittenText({
    text: name,
    imagePath,
    outputPath,
    position: {
      startLeft: 430,
      endLeft: 1357,
      startTop: 645,
      endBottom: 707,
    },
    fontSize: 68,
    fontColor: '#2d5016',
  });
}

/**
 * Combined function: Add QR code AND name to invitation
 */
export async function addQRAndNameToInvitation(
  qrCodePath: string,
  invitationPath: string,
  guestName: string,
  outputPath: string,
  qrPosition: {
    qrWidth: number;
    qrHeight: number;
    boxLeft: number;
    boxRight: number;
    boxTop: number;
    marginAboveBox?: number;
  },
  customFontPath?: string,
): Promise<string> {
  try {
    // Step 1: Add QR code first
    const tempWithQR = outputPath.replace(/\.(jpg|png|pdf)$/, '_temp_qr.jpg');

    const {
      qrWidth,
      qrHeight,
      boxLeft,
      boxRight,
      boxTop,
      marginAboveBox = 20,
    } = qrPosition;
    const boxCenterX = (boxLeft + boxRight) / 2;
    const qrLeft = boxCenterX - qrWidth / 2;
    const qrTop = boxTop - qrHeight - marginAboveBox;

    // Resize QR code
    const resizedQR = await sharp(qrCodePath)
      .resize(qrWidth, qrHeight, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toBuffer();

    // Add QR code to invitation
    await sharp(invitationPath)
      .composite([
        {
          input: resizedQR,
          top: qrTop,
          left: qrLeft,
        },
      ])
      .jpeg({ quality: 95 })
      .toFile(tempWithQR);

    // Step 2: Add name to the image with QR code
    await addNameToInvitation(
      guestName,
      tempWithQR,
      outputPath,
      customFontPath,
    );

    // Step 3: Clean up temp file
    await fs.unlink(tempWithQR);
    return outputPath;
  } catch (error) {
    console.error('❌ Error adding QR and name:', error);
    throw error;
  }
}

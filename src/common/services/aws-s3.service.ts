import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { CONFIG } from 'src/main';
import { Time } from '../enums/constants.enum';
import { IvGeneratorType } from '../interfaces/global.type';

@Injectable()
export class AwsS3Service {
  logger = new Logger(AwsS3Service.name);
  s3Client: S3Client;
  initStatus = false;

  async init() {
    if (this.initStatus) return;
    this.s3Client = new S3Client({
      region: CONFIG.AWS.REGION,
      credentials: {
        accessKeyId: CONFIG.AWS.ACCESS_KEY_ID,
        secretAccessKey: CONFIG.AWS.SECRET_ACCESS_KEY,
      },
    });
    this.initStatus = true;
  }

  async generatePresignedUrl(
    fileName: string,
    subDirectory: string,
  ): Promise<string> {
    await this.init();
    const command = new PutObjectCommand({
      Bucket: CONFIG.AWS.S3_BUCKET_NAME,
      Key: `${subDirectory}/${fileName}`,
      ContentType: 'image/jpeg',
      Metadata: {
        'Cache-Control': `max-age=${Time.ONE_MONTH}`,
      },
    });

    return getSignedUrl(this.s3Client, command, {
      expiresIn: Time.TEN_MINUTES,
    });
  }

  async upload(
    fileBuffer: { buffer: Buffer },
    fileName: string,
  ): Promise<IvGeneratorType> {
    await this.init();
    // Convert ArrayBuffer to Buffer if needed
    const body =
      fileBuffer.buffer instanceof ArrayBuffer
        ? Buffer.from(fileBuffer.buffer)
        : fileBuffer.buffer;

    const command = new PutObjectCommand({
      Bucket: CONFIG.AWS.S3_BUCKET_NAME,
      Key: `${fileName}.jpg`,
      Body: body,
      ContentType: 'image/jpeg',
      Metadata: {
        'Cache-Control': `max-age=${Time.ONE_MONTH}`,
      },
    });

    try {
      await this.s3Client.send(command);

      // Return the public URL of the uploaded file
      return {
        fileUrl: `https://s3.${CONFIG.AWS.REGION}.amazonaws.com/${CONFIG.AWS.S3_BUCKET_NAME}/${fileName}.jpg`,
        fileBuffer: fileBuffer.buffer,
        contentType: 'image/jpeg',
        fileName,
      };
    } catch (error) {
      this.logger.error('Failed to upload file to S3:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async delete(fileUrl: string) {
    await this.init();
    try {
      const deleteParams = {
        Bucket: CONFIG.AWS.S3_BUCKET_NAME,
        Key: fileUrl.substring(
          fileUrl.lastIndexOf(CONFIG.AWS.S3_BUCKET_NAME) +
            CONFIG.AWS.S3_BUCKET_NAME.length +
            1,
        ),
      };
      const deleteCommand = new DeleteObjectCommand(deleteParams);
      this.s3Client.send(deleteCommand);
    } catch (error) {
      this.logger.error('Failed to delete file from S3:', error);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }
}

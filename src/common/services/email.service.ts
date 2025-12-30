import { join } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import * as ejs from 'ejs';
import { Types } from 'mongoose';
import { createTransport } from 'nodemailer';
import { EmailBaseType, EmailType } from 'src/common/interfaces/global.type';
import { CONFIG } from 'src/main';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter;
  private yahooTransporter;
  private readonly directories: string[] = [
    process.cwd(),
    'dist',
    'public',
    'mails',
    'templates',
  ];

  private initialized = false;
  private yahooInitialized = false;

  init(receiverType: 'default' | 'yahoo' = 'default') {
    console.log({ receiverType });
    switch (receiverType) {
      case 'yahoo':
        if (this.yahooInitialized) return;
        this.yahooTransporter = createTransport({
          host: 'smtp.zoho.eu',
          port: 465,
          secure: true,
          auth: {
            user: CONFIG.MAIL.USERNAME_ZOHO,
            pass: CONFIG.MAIL.PASSWORD_ZOHO,
          },
        });
        this.yahooInitialized = true;
        break;
      default:
        if (this.initialized) return;
        this.transporter = createTransport({
          service: 'gmail',
          auth: {
            user: CONFIG.MAIL.USERNAME,
            pass: CONFIG.MAIL.PASSWORD,
          },
        });
        this.initialized = true;
    }
  }

  getTransporterType(email: string): 'yahoo' | 'default' {
    if (
      email.includes('@ymail') ||
      email.includes('@yahoo') ||
      email.includes('@rocket')
    ) {
      return 'yahoo';
    }

    return 'default';
  }

  async sendMail<T>({
    to,
    subject,
    mailType,
    attachments,
    ...context
  }: EmailBaseType<T>) {
    try {
      console.log(to);
      if (!to) {
        this.logger.error('No recipient provided for mail...');
        return;
      }
      const transporterType = this.getTransporterType(to);
      await this.init(transporterType);

      const content = (await this.buildMail(
        mailType,
        subject,
        context,
      )) as string;
      const mappedAttachments =
        attachments?.map((attachment) => ({
          ...attachment,
          content: attachment.content,
        })) || undefined;

      const result = await this.postMail({
        to,
        subject,
        content,
        transporterType,
        attachments: mappedAttachments,
      });
      this.logger.log(`Email sent: ${result.response}`);
    } catch (error) {
      this.logger.error('Error sending mail', error);
      throw error;
    }
  }

  async buildMail<T>(mailType: EmailType, subject: string, context: T) {
    const childTemplatePath = join(...this.directories, `${mailType}.ejs`);
    return ejs.renderFile(childTemplatePath, {
      ...context,
      subject,
    });
  }

  private async postMail({
    to,
    subject,
    content,
    transporterType,
    attachments,
  }: {
    to: string;
    subject: string;
    content: string;
    transporterType: 'yahoo' | 'default';
    attachments?: {
      filename: string;
      content: Buffer;
      contentType: string;
    }[];
  }) {
    const messageId = `${new Types.ObjectId()}@event.rsvp`;
    const from = `${CONFIG.MAIL.FROM_FROM_NAME} <${CONFIG.MAIL.FROM_ADDRESS}>`;

    const mailOptions = {
      from,
      to,
      subject,
      html: content,
      headers: {
        'Message-ID': messageId,
        'In-Reply-To': messageId,
        References: messageId,
      },
      attachments,
    };

    if (transporterType === 'default')
      return this.transporter.sendMail(mailOptions);

    return this.yahooTransporter.sendMail(mailOptions);
  }
}

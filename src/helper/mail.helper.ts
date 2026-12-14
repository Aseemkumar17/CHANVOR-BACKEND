import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class MailHelper {
  createSender() {
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPassword = process.env.SMTP_PASSWORD;
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT || 465);
    if (
      !smtpUser ||
      !smtpPassword ||
      !host ||
      !Number.isInteger(port) ||
      port < 1 ||
      port > 65535
    ) {
      throw new ServiceUnavailableException('SMTP is not configured.');
    }

    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: smtpUser, pass: smtpPassword },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });

    return (message: { to: string; subject: string; text: string }) =>
      transport.sendMail({ ...message, from: smtpUser });
  }
}

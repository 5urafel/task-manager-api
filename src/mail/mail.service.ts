import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter?: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.config.get('SMTP_PORT') ?? 587),
        secure: Number(this.config.get('SMTP_PORT') ?? 587) === 465,
        auth: { user, pass },
      });
    }
  }

  async sendWelcomeEmail(to: string,
     name: string): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(`SMTP not configured; skipped welcome email for ${to}`);
      return;
    }

    await this.transporter.sendMail({
      from: this.config.get('MAIL_FROM') ?? 'Task Manager <no-reply@example.com>',
      to,
      subject: 'Welcome to Task Manager',
      text: `Hello ${name}, your account is ready.`,
      html: `<h2>Welcome, ${this.escapeHtml(name)}!</h2><p>Your account is ready.</p>`,
    });
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]!);
  }
}

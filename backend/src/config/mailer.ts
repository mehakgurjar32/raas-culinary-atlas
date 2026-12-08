import nodemailer from 'nodemailer';
import { env, integrations } from './env';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!integrations.hasSmtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return transporter;
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  devPreviewUrl?: string;
}): Promise<{ delivered: boolean; mode: 'smtp' | 'dev_console_fallback'; previewUrl?: string }> {
  const mailer = getTransporter();
  if (mailer) {
    await mailer.sendMail({
      from: env.smtpFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return { delivered: true, mode: 'smtp' };
  }

  console.log(
    `[Email Dev Fallback] To: ${options.to} | Subject: ${options.subject}` +
      (options.devPreviewUrl ? ` | Action URL: ${options.devPreviewUrl}` : '')
  );
  return {
    delivered: false,
    mode: 'dev_console_fallback',
    previewUrl: env.isDev ? options.devPreviewUrl : undefined,
  };
}

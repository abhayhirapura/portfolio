import nodemailer from 'nodemailer';
import { config } from '../config/env.js';
import { escapeHtml } from '../utils/helpers.js';
import { logger } from '../utils/logger.js';

function resendConfigured() {
  return Boolean(config.RESEND_API_KEY);
}

function smtpConfigured() {
  return Boolean(config.SMTP_HOST && config.SMTP_USER && config.SMTP_PASS);
}

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT || 587,
      secure: Boolean(config.SMTP_SECURE),
      auth: { user: config.SMTP_USER, pass: config.SMTP_PASS },
    });
  }
  return transporter;
}

async function sendViaResend({ to, subject, html, text, replyTo }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.EMAIL_FROM,
      to: [to],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 200)}`);
  }
  return 'resend';
}

async function sendViaSmtp({ to, subject, html, text, replyTo }) {
  await getTransporter().sendMail({
    from: config.EMAIL_FROM,
    to,
    subject,
    html,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
  return 'smtp';
}

async function deliver(payload) {
  if (resendConfigured()) return sendViaResend(payload);
  if (smtpConfigured()) return sendViaSmtp(payload);
  return null;
}

export function emailConfigured() {
  return resendConfigured() || smtpConfigured();
}

export async function sendContactNotification(message) {
  if (!emailConfigured()) {
    return { status: 'skipped', provider: null, error: 'Email provider not configured' };
  }

  const safe = {
    name: escapeHtml(message.fullName),
    email: escapeHtml(message.email),
    company: escapeHtml(message.company || '—'),
    reason: escapeHtml(message.reason || '—'),
    subject: escapeHtml(message.subject),
    message: escapeHtml(message.message).replace(/\n/g, '<br />'),
  };

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#1a1916">
      <h2 style="font-size:18px">New portfolio message</h2>
      <p><strong>From:</strong> ${safe.name} &lt;${safe.email}&gt;</p>
      <p><strong>Company:</strong> ${safe.company}</p>
      <p><strong>Reason:</strong> ${safe.reason}</p>
      <p><strong>Subject:</strong> ${safe.subject}</p>
      <hr style="border:none;border-top:1px solid #e5e1d8" />
      <p style="line-height:1.7">${safe.message}</p>
    </div>`;

  const text = [
    'New portfolio message',
    `From: ${message.fullName} <${message.email}>`,
    `Company: ${message.company || '-'}`,
    `Reason: ${message.reason || '-'}`,
    `Subject: ${message.subject}`,
    '',
    message.message,
  ].join('\n');

  try {
    const provider = await deliver({
      to: config.EMAIL_TO,
      subject: `Portfolio: ${message.subject}`,
      html,
      text,
      replyTo: message.email,
    });
    return { status: provider ? 'sent' : 'skipped', provider, error: null };
  } catch (error) {
    logger.warn('Contact notification failed', { message: error.message });
    return { status: 'failed', provider: resendConfigured() ? 'resend' : 'smtp', error: error.message };
  }
}

export async function sendReply({ to, subject, body }) {
  if (!emailConfigured()) {
    return { status: 'failed', provider: null, error: 'Email provider not configured' };
  }
  try {
    const provider = await deliver({
      to,
      subject,
      text: body,
      html: `<div style="font-family:Inter,Arial,sans-serif;line-height:1.7;color:#1a1916">${escapeHtml(body).replace(/\n/g, '<br />')}</div>`,
    });
    return { status: 'sent', provider };
  } catch (error) {
    return { status: 'failed', provider: resendConfigured() ? 'resend' : 'smtp', error: error.message };
  }
}

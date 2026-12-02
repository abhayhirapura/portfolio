import { emailConfigured, sendContactNotification } from '../services/email.js';
import { config } from '../config/env.js';

async function main() {
  if (!emailConfigured()) {
    console.error('Email is not configured. Set RESEND_API_KEY or SMTP credentials in server/.env.');
    process.exit(1);
  }

  const result = await sendContactNotification({
    fullName: 'APSR Integration Check',
    email: 'integration-check@example.com',
    company: '',
    reason: 'Integration verification',
    subject: 'APSR contact email check',
    message: 'This is a one-off verification message from the APSR portfolio contact notification pipeline.',
  });

  if (result.status !== 'sent') {
    console.error(`Email check failed: ${result.status}${result.error ? ` (${result.error.slice(0, 180)})` : ''}`);
    process.exit(1);
  }

  console.log(`Email check passed via ${result.provider}.`);
  console.log(`Recipient: configured EMAIL_TO (${config.EMAIL_TO.replace(/^(.).*(@.*)$/, '$1***$2')})`);
}

main().catch((error) => {
  console.error('Email check failed:', error.message);
  process.exit(1);
});

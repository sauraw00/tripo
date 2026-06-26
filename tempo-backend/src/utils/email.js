import { env } from '../config/env.js';

export async function sendEmail({ to, subject, text, html }) {
  if (!env.emailEnabled) {
    console.log(`[Email disabled] Would send to ${to}: ${subject}`);
    return { sent: false, skipped: true };
  }

  try {
    // SMTP integration will be added when credentials are available
    console.log(`[Email stub] to=${to} subject=${subject}`);
    return { sent: true };
  } catch (err) {
    console.error('[Email error]', err.message);
    return { sent: false, error: err.message };
  }
}

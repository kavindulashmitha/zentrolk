const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_7rw58ab';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_riqe3he';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'sC4ET03uXl2pcGP62';

/** Generates a 6-digit numeric verification code. */
export function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Sends a 6-digit verification code directly to the customer's email via EmailJS REST API.
 */
export async function sendVerificationEmail({ toEmail, toName, code }) {
  const expiryTime = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('en-LK', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        to_email: toEmail,
        email: toEmail,
        to_name: toName || 'Customer',
        customer_name: toName || 'Customer',
        otp_code: code,
        code,
        passcode: code,
        time: expiryTime,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || 'Failed to send verification email.');
  }

  return { mode: 'emailjs' };
}

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

/** Returns true when all EmailJS credentials are configured for live inbox delivery. */
export function isRealEmailConfigured() {
  return Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);
}

/** Generates a 6-digit numeric verification code. */
export function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Sends a 6-digit verification code to the customer's email via EmailJS REST API
 * when configured, or returns demo mode metadata otherwise.
 */
export async function sendVerificationEmail({ toEmail, toName, code }) {
  if (!isRealEmailConfigured()) {
    return { mode: 'demo', code };
  }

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

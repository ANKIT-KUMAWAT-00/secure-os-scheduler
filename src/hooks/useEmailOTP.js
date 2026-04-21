import emailjs from '@emailjs/browser'

// ─────────────────────────────────────────────────────────────────
//  HOW TO SET UP REAL EMAIL OTP:
//
//  1. Go to https://www.emailjs.com and create a free account
//  2. Add an Email Service (Gmail, Outlook, etc.)
//  3. Create an Email Template with these variables:
//       Subject: "Your OTP — Secure OS Scheduler"
//       Body:    "Your OTP is: {{otp_code}}"
//               "Valid for 5 minutes."
//               "To: {{to_name}}"
//  4. Replace the three placeholders below with your real IDs
//  5. Run `npm run dev` — real emails will be sent!
// ─────────────────────────────────────────────────────────────────

const SERVICE_ID  = 'service_zndz9ow'
const TEMPLATE_ID = 'template_5c0bjem'
const PUBLIC_KEY  = 'St6Q7i8VXbYuLib2Y' // e.g. 'AbCdEfGhIjKlMnOp'

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function sendOTP({ toEmail, toName, otpCode }) {
  // If not configured yet, fall back gracefully
  if (SERVICE_ID === 'YOUR_SERVICE_ID') {
    console.warn('[EmailJS] Not configured — showing OTP in console and UI (demo mode)')
    console.log(`%c📧 OTP for ${toEmail}: ${otpCode}`, 'color:#00ff41;font-size:16px;font-weight:bold')
    return { success: true, demo: true }
  }

  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      { to_email: toEmail, to_name: toName, otp_code: otpCode },
      { publicKey: PUBLIC_KEY }
    )
    return { success: true, demo: false }
  } catch (err) {
    console.error('[EmailJS] Send failed:', err)
    return { success: false, error: err?.text || err?.message || 'Unknown error' }
  }
}

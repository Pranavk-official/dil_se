export async function sendOtpEmail(email: string, code: string) {
  console.log(`
  ======================================
  🔐 OTP generated for ${email}: ${code}
  ======================================
  `);
}

import nodemailer from "nodemailer";

export async function sendOtpEmail(email: string, code: string) {
  
  // 1. DEVELOPMENT MODE: Log to console
  if (process.env.NODE_ENV !== "production") {
    console.log(`
    ======================================
    🔐 DEVELOPMENT OTP LOG
    📧 To:   ${email}
    🔑 Code: ${code}
    ======================================
    `);
    return;
  }

  // 2. PRODUCTION MODE: Send via Nodemailer
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // Use true for port 465, false for all other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: '"Dil Se Bakery" <noreply@dilsebakery.com>',
      to: email,
      subject: "Your Login Code - Dil Se Bakery",
      text: `Your login code is: ${code}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #d97706;">Dil Se Bakery 🍞</h2>
          <p>Here is your login code:</p>
          <h1 style="letter-spacing: 5px; background: #f3f4f6; padding: 10px; display: inline-block;">${code}</h1>
          <p style="color: #666; font-size: 12px;">This code will expire in 10 minutes.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send email in production:", error);
    // In production, throw error so frontend receives feedback
    throw new Error("Email service failed to send");
  }
}

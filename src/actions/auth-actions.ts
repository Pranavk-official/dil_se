"use server";

import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email-service";
import { signToken, verifyToken } from "@/lib/auth-token";
import { cookies } from "next/headers";
import { addMinutes } from "date-fns";
import { emailSchema, otpSchema } from "@/lib/validators/auth";

// 1. Request OTP
export async function requestOtpAction(rawInput: unknown) {
  const result = emailSchema.safeParse(rawInput);

  if (!result.success) {
    return { success: false, message: "Invalid email format" };
  }

  const { email } = result.data;

  // --- LOGIC CHANGE START ---
  // In Production: Generate Random Code
  // In Development: Use Fixed Code '123456' for ease of testing
  let code: string;
  
  if (process.env.NODE_ENV === "production") {
    code = Math.floor(100000 + Math.random() * 900000).toString();
  } else {
    code = "123456"; 
  }
  // --- LOGIC CHANGE END ---

  const expiresAt = addMinutes(new Date(), 10);

  try {
    await prisma.verificationCode.upsert({
      where: { email },
      update: { code, expiresAt },
      create: { email, code, expiresAt },
    });

    await sendOtpEmail(email, code);

    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    console.error("OTP Error:", error);
    return { success: false, message: "Failed to send OTP" };
  }
}

// 2. Verify OTP & Login
export async function verifyOtpAction(rawInput: unknown) {
  const result = otpSchema.safeParse(rawInput);

  if (!result.success) {
    return { success: false, message: "Invalid input" };
  }

  const { email, otp } = result.data;

  const record = await prisma.verificationCode.findUnique({
    where: { email },
  });

  if (!record) return { success: false, message: "No OTP request found" };
  if (record.code !== otp) return { success: false, message: "Invalid OTP" };
  if (new Date() > record.expiresAt) return { success: false, message: "OTP Expired" };

  // OTP Valid - Find or Create User
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: { email, role: "USER" },
    });
  }

  // Generate JWT
  const token = await signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Set HTTP-Only Cookie
  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  // Delete used OTP
  await prisma.verificationCode.delete({ where: { email } });

  return { success: true, user };
}

// 3. Get Current Session
export async function getSessionAction() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  return {
    userId: payload.userId as string,
    email: payload.email as string,
    role: payload.role as string,
  };
}

// 4. Logout
export async function logoutAction() {
  (await cookies()).delete("session");
  return { success: true };
}

import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

export const otpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, { message: "OTP must be exactly 6 digits" }),
});

export type EmailFormData = z.infer<typeof emailSchema>;
export type OtpFormData = z.infer<typeof otpSchema>;

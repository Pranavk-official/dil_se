"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { userAtom } from "@/lib/store";
import { requestOtpAction, verifyOtpAction } from "@/actions/auth-actions";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { emailSchema, otpSchema, EmailFormData, OtpFormData } from "@/lib/validators/auth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

export default function LoginPage() {
  const [step, setStep] = useState<"EMAIL" | "OTP">("EMAIL");
  const [emailForOtp, setEmailForOtp] = useState(""); 
  const [serverError, setServerError] = useState("");
  
  const setUser = useSetAtom(userAtom);
  const router = useRouter();

  // --- FORM 1: EMAIL STEP ---
  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const requestOtpMutation = useMutation({
    mutationFn: async (data: EmailFormData) => {
      setServerError("");
      const result = await requestOtpAction(data);
      if (!result.success) throw new Error(result.message);
      return result;
    },
    onSuccess: (_, variables) => {
      setEmailForOtp(variables.email);
      setStep("OTP");
      toast.info("OTP Sent! Check console in Dev.");
    },
    onError: (err) => setServerError(err.message),
  });

  function onEmailSubmit(data: EmailFormData) {
    requestOtpMutation.mutate(data);
  }

  // --- FORM 2: OTP STEP ---
  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { email: "", otp: "" },
  });

  // Sync email to the second form
  useEffect(() => {
    if (emailForOtp) {
      otpForm.setValue("email", emailForOtp);
    }
  }, [emailForOtp, otpForm]);

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: OtpFormData) => {
      setServerError("");
      const result = await verifyOtpAction(data);
      if (!result.success) throw new Error(result.message);
      return result.user;
    },
    onSuccess: (user) => {
      if (user) {
        // 1. Set Global State
        setUser({ userId: user.id, email: user.email, role: user.role });
        toast.success("Welcome back!");

        // 2. Conditional Redirect based on Role
        if (user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/"); // Redirect users to Home (Shop) instead of Profile
        }
      }
    },
    onError: (err) => setServerError(err.message),
  });

  function onOtpSubmit(data: OtpFormData) {
    verifyOtpMutation.mutate(data);
  }

  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle className="text-center">
            {step === "EMAIL" ? "Log In / Sign Up" : "Verify Your Email"}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {serverError && (
            <Alert variant="destructive">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          {step === "EMAIL" ? (
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
                <FormField
                  control={emailForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="name@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={requestOtpMutation.isPending}
                >
                  {requestOtpMutation.isPending ? "Sending OTP..." : "Send Code"}
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-4">
                <div className="text-sm text-center mb-2 text-muted-foreground">
                  Code sent to <strong>{emailForOtp}</strong>
                </div>
                <FormField
                  control={otpForm.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Enter Code</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123456" 
                          className="text-center text-2xl tracking-widest" 
                          maxLength={6} 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={verifyOtpMutation.isPending}
                >
                  {verifyOtpMutation.isPending ? "Verifying..." : "Verify & Login"}
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full" 
                  onClick={() => setStep("EMAIL")}
                >
                  Back to Email
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

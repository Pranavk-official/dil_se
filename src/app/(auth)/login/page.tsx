"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAtom } from "jotai";
import { userAtom, guestCartAtom } from "@/lib/store";
import { requestOtpAction, verifyOtpAction } from "@/actions/auth-actions";
import { mergeGuestCartAction } from "@/actions/order-actions"; // New import
import { useRouter, useSearchParams } from "next/navigation";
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
  
  const [user, setUser] = useAtom(userAtom);
  const [guestCart, setGuestCart] = useAtom(guestCartAtom); // Access guest cart
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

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

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { email: "", otp: "" },
  });

  useEffect(() => {
    if (emailForOtp) {
      otpForm.setValue("email", emailForOtp);
    }
  }, [emailForOtp, otpForm]);

  // --- MERGE LOGIC ---
  const mergeCartMutation = useMutation({
    mutationFn: async () => {
      if (guestCart.length > 0) {
        // Only map what the server needs: id and qty
        const itemsToMerge = guestCart.map(i => ({ productId: i.productId, quantity: i.quantity }));
        await mergeGuestCartAction(itemsToMerge);
      }
    },
    onSuccess: () => {
      setGuestCart([]); // Clear local cart
      toast.success("Cart items synced!");
    },
    onError: (err) => console.error("Merge failed", err)
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: OtpFormData) => {
      setServerError("");
      const result = await verifyOtpAction(data);
      if (!result.success) throw new Error(result.message);
      return result.user;
    },
    onSuccess: async (userData) => {
      if (userData) {
        setUser({ userId: userData.id, email: userData.email, role: userData.role });
        toast.success("Welcome back!");

        // 1. Merge Cart if exists
        if (guestCart.length > 0) {
          await mergeCartMutation.mutateAsync();
        }

        // 2. Redirect
        if (userData.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push(redirectUrl);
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
                  disabled={verifyOtpMutation.isPending || mergeCartMutation.isPending}
                >
                  {verifyOtpMutation.isPending || mergeCartMutation.isPending ? "Verifying & Syncing..." : "Verify & Login"}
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

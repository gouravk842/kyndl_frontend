import { z } from "zod";

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[0-9]/, "Include at least one number");

const otp = z
  .string()
  .min(4, "Enter the code from your email")
  .regex(/^\d+$/, "The code is numbers only");

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    email: z.email("Enter a valid email address"),
    password,
    password_confirm: z.string(),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Passwords do not match",
    path: ["password_confirm"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const verifyEmailSchema = z.object({
  otp,
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    otp,
    new_password: password,
    new_password_confirm: z.string(),
  })
  .refine((data) => data.new_password === data.new_password_confirm, {
    message: "Passwords do not match",
    path: ["new_password_confirm"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const emailCodeRequestSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export type EmailCodeRequestFormValues = z.infer<typeof emailCodeRequestSchema>;

export const emailCodeVerifySchema = z.object({
  otp,
});

export type EmailCodeVerifyFormValues = z.infer<typeof emailCodeVerifySchema>;

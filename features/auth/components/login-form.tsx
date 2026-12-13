"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ROUTES } from "@/constants/routes";
import { AuthField } from "@/features/auth/components/auth-field";
import { AuthSheet } from "@/features/auth/components/auth-sheet";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { MetalButton } from "@/features/auth/components/metal-button";
import {
  type EmailCodeRequestFormValues,
  emailCodeRequestSchema,
  type EmailCodeVerifyFormValues,
  emailCodeVerifySchema,
  type LoginFormValues,
  loginSchema,
} from "@/features/auth/schemas/auth.schema";
import { useAuth } from "@/hooks/use-auth";
import { postAuthDestination, withCallbackUrl } from "@/lib/navigation";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";
import type { ApiError } from "@/types/api";

type Mode = "code" | "password";
type CodeStep = "email" | "code";

function goAfterAuth(dest: string) {
  window.location.replace(dest);
}

export function LoginForm() {
  const { login, isLoggingIn } = useAuth();
  const setUser = useAuthStore((s) => s.setUser);
  const callbackUrl = useSearchParams().get("callbackUrl");
  const [mode, setMode] = useState<Mode>("code");
  const [codeStep, setCodeStep] = useState<CodeStep>("email");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const passwordForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const emailForm = useForm<EmailCodeRequestFormValues>({
    resolver: zodResolver(emailCodeRequestSchema),
    defaultValues: { email: "" },
  });
  const codeForm = useForm<EmailCodeVerifyFormValues>({
    resolver: zodResolver(emailCodeVerifySchema),
    defaultValues: { otp: "" },
  });

  async function requestCode(values: EmailCodeRequestFormValues) {
    setBusy(true);
    try {
      const res = await authService.requestEmailCode(values);
      setEmail(res.email);
      setCodeStep("code");
      toast.success("Check your email for a code.");
    } catch (error) {
      toast.error((error as ApiError)?.message ?? "Could not send the code");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(values: EmailCodeVerifyFormValues) {
    setBusy(true);
    try {
      const res = await authService.verifyEmailCode({
        email,
        otp: values.otp,
      });
      if (!res.user) throw new Error("Sign-in failed.");
      setUser(res.user);
      toast.success(res.created ? "Welcome to Kyndl!" : "Welcome back!");
      goAfterAuth(postAuthDestination(callbackUrl));
    } catch (error) {
      toast.error(
        (error as ApiError)?.message ??
          (error instanceof Error
            ? error.message
            : "Could not verify the code"),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSheet
      title="Welcome back"
      description={
        mode === "code"
          ? "Continue with Google or a one-time email code — no password needed."
          : "Sign in with your email and password."
      }
    >
      <div className="space-y-4 lg:space-y-3.5">
        {mode === "code" ? (
          <>
            <GoogleSignInButton
              disabled={busy}
              onSignedIn={async ({ created }) => {
                toast.success(created ? "Welcome to Kyndl!" : "Welcome back!");
                goAfterAuth(postAuthDestination(callbackUrl));
              }}
            />

            {codeStep === "email" ? (
              <form
                onSubmit={emailForm.handleSubmit(requestCode)}
                className="space-y-4 lg:space-y-3.5"
              >
                <AuthField
                  id="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  error={emailForm.formState.errors.email?.message}
                  {...emailForm.register("email")}
                />
                <MetalButton type="submit" disabled={busy}>
                  {busy ? "Sending…" : "Email me a code"}
                </MetalButton>
              </form>
            ) : (
              <form
                onSubmit={codeForm.handleSubmit(verifyCode)}
                className="space-y-4 lg:space-y-3.5"
              >
                <AuthField
                  id="otp"
                  label={`Code sent to ${email}`}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  error={codeForm.formState.errors.otp?.message}
                  {...codeForm.register("otp")}
                />
                <MetalButton type="submit" disabled={busy}>
                  {busy ? "Checking…" : "Sign in"}
                </MetalButton>
                <div className="flex items-center justify-between text-xs text-[#7A6258]">
                  <button
                    type="button"
                    className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
                    disabled={busy}
                    onClick={() => {
                      setCodeStep("email");
                      codeForm.reset();
                    }}
                  >
                    Use a different email
                  </button>
                  <button
                    type="button"
                    className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
                    disabled={busy}
                    onClick={() => requestCode({ email })}
                  >
                    Resend code
                  </button>
                </div>
              </form>
            )}
          </>
        ) : (
          <form
            onSubmit={passwordForm.handleSubmit((data) => login(data))}
            className="space-y-4 lg:space-y-3.5"
          >
            <AuthField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              error={passwordForm.formState.errors.email?.message}
              {...passwordForm.register("email")}
            />
            <AuthField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              error={passwordForm.formState.errors.password?.message}
              action={
                <Link
                  href={ROUTES.forgotPassword}
                  className="text-xs font-medium text-[#C75B39] underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              }
              {...passwordForm.register("password")}
            />
            <MetalButton type="submit" disabled={isLoggingIn}>
              {isLoggingIn ? "Signing in…" : "Sign in"}
            </MetalButton>
          </form>
        )}

        <p className="text-center text-sm text-[#7A6258]">
          {mode === "code" ? (
            <>
              Prefer a password?{" "}
              <button
                type="button"
                className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
                onClick={() => setMode("password")}
              >
                Sign in with password
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
                onClick={() => setMode("code")}
              >
                Use an email code instead
              </button>
            </>
          )}
        </p>

        <p className="text-center text-sm text-[#7A6258]">
          New to Kyndl?{" "}
          <Link
            href={withCallbackUrl(ROUTES.register, callbackUrl)}
            className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
          {" · "}
          <button
            type="button"
            className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
            onClick={() => {
              setMode("code");
              setCodeStep("email");
            }}
          >
            Or just get a code
          </button>
        </p>
      </div>
    </AuthSheet>
  );
}

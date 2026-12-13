"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ANALYTICS_EVENTS } from "@/constants/analytics-events";
import { AuthField } from "@/features/auth/components/auth-field";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { MetalButton } from "@/features/auth/components/metal-button";
import {
  type EmailCodeRequestFormValues,
  emailCodeRequestSchema,
  type EmailCodeVerifyFormValues,
  emailCodeVerifySchema,
} from "@/features/auth/schemas/auth.schema";
import { track } from "@/services/analytics/analytics.service";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";
import type { ApiError } from "@/types/api";

type Step = "email" | "code" | "working";

/**
 * In-builder Save & send sign-in. Email → 6-digit code → session, without
 * leaving the page. Callers run claim/publish in `onSignedIn`.
 */
export function EmailCodeSheet({
  open,
  onOpenChange,
  experienceType,
  onSignedIn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gift slug, for analytics. */
  experienceType?: string;
  /**
   * Runs after cookies are set and the auth store has the user. Throw to keep
   * the sheet open on the "working" step with the error toast.
   */
  onSignedIn: (ctx: { created: boolean }) => Promise<void>;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const emailForm = useForm<EmailCodeRequestFormValues>({
    resolver: zodResolver(emailCodeRequestSchema),
    defaultValues: { email: "" },
  });
  const codeForm = useForm<EmailCodeVerifyFormValues>({
    resolver: zodResolver(emailCodeVerifySchema),
    defaultValues: { otp: "" },
  });

  useEffect(() => {
    if (!open) return;
    track({
      name: ANALYTICS_EVENTS.BUILDER_SIGNIN_SHOWN,
      properties: { type: experienceType ?? null },
    });
  }, [open, experienceType]);

  function resetSheet() {
    setStep("email");
    setBusy(false);
    setEmail("");
    emailForm.reset();
    codeForm.reset();
  }

  function handleOpenChange(next: boolean) {
    if (!next) resetSheet();
    onOpenChange(next);
  }

  async function requestCode(values: EmailCodeRequestFormValues) {
    setBusy(true);
    try {
      const res = await authService.requestEmailCode(values);
      setEmail(res.email);
      setStep("code");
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
      setStep("working");
      await onSignedIn({ created: Boolean(res.created) });
      handleOpenChange(false);
    } catch (error) {
      setStep("code");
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
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92dvh] w-full max-w-md rounded-t-[1.75rem] border-[#F4DDD0] bg-[#FFF7F1] px-6 pt-6 pb-8 sm:max-w-md"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-2xl text-[#3A2A25]">
            {step === "working"
              ? "Saving your gift…"
              : step === "code"
                ? "Enter the code"
                : "Save & send"}
          </SheetTitle>
          <SheetDescription className="text-[#7A6258]">
            {step === "working"
              ? "Uploading your photos and creating your gift. Keep this tab open."
              : step === "code"
                ? `We emailed a code to ${email}. It expires in a few minutes.`
                : "Continue with Google, or get a one-time code by email — no password."}
          </SheetDescription>
        </SheetHeader>

        {step === "email" ? (
          <div className="mt-6 space-y-4">
            <GoogleSignInButton
              disabled={busy}
              onSignedIn={async ({ created }) => {
                setStep("working");
                await onSignedIn({ created });
                handleOpenChange(false);
              }}
            />
            <form
              onSubmit={emailForm.handleSubmit(requestCode)}
              className="space-y-4"
            >
              <AuthField
                id="save-email"
                label="Email"
                type="email"
                autoComplete="email"
                error={emailForm.formState.errors.email?.message}
                {...emailForm.register("email")}
              />
              <MetalButton type="submit" disabled={busy}>
                {busy ? "Sending…" : "Email me a code"}
              </MetalButton>
              <p className="text-center text-xs text-[#92786C]">
                Free to make. You only pay when you send.
              </p>
            </form>
          </div>
        ) : null}

        {step === "code" ? (
          <form
            onSubmit={codeForm.handleSubmit(verifyCode)}
            className="mt-6 space-y-4"
          >
            <AuthField
              id="save-otp"
              label="Code"
              inputMode="numeric"
              autoComplete="one-time-code"
              error={codeForm.formState.errors.otp?.message}
              {...codeForm.register("otp")}
            />
            <MetalButton type="submit" disabled={busy}>
              {busy ? "Checking…" : "Continue"}
            </MetalButton>
            <div className="flex items-center justify-between text-xs text-[#7A6258]">
              <button
                type="button"
                className="font-medium text-[#C75B39] underline-offset-4 hover:underline"
                disabled={busy}
                onClick={() => {
                  setStep("email");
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
            <p className="text-center text-xs text-[#92786C]">
              Check spam if it isn&apos;t there in a minute.
            </p>
          </form>
        ) : null}

        {step === "working" ? (
          <div className="mt-10 flex flex-col items-center gap-3 text-[#7A6258]">
            <Loader2 className="size-8 animate-spin text-[#C75B39]" />
            <p className="text-sm">Almost there…</p>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

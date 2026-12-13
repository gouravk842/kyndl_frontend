"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { env } from "@/config/env";
import { renderGoogleButton } from "@/lib/google-gis";
import { isInAppBrowser } from "@/lib/in-app-browser";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";
import type { ApiError } from "@/types/api";
import type { User } from "@/types/user";

/**
 * "Continue with Google" via Google Identity Services. Hidden when:
 * - no public client id is configured
 * - the API has Google disabled
 * - the visitor is in an in-app browser (Instagram / WhatsApp / etc.)
 */
export function GoogleSignInButton({
  onSignedIn,
  disabled,
}: {
  /**
   * Called after cookies are set and the auth store has the user. Throw to
   * surface an error toast without navigating away.
   */
  onSignedIn: (ctx: { user: User; created: boolean }) => Promise<void> | void;
  disabled?: boolean;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const hostRef = useRef<HTMLDivElement>(null);
  const onSignedInRef = useRef(onSignedIn);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    onSignedInRef.current = onSignedIn;
  }, [onSignedIn]);

  useEffect(() => {
    if (disabled) return;
    const clientId = env.NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID?.trim();
    if (!clientId) return;
    if (isInAppBrowser()) return;

    let cancelled = false;

    async function setup() {
      try {
        const providers = await authService.listOAuthProviders();
        if (cancelled) return;
        if (!providers.some((p) => p.id === "google")) return;

        setVisible(true);
        // Wait a frame so the host is mounted before GIS measures width.
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        if (cancelled || !hostRef.current) return;

        await renderGoogleButton(hostRef.current, {
          clientId: clientId!,
          onCredential: async (idToken) => {
            setBusy(true);
            try {
              const res = await authService.oauthLogin("google", {
                id_token: idToken,
              });
              if (!res.user) throw new Error("Google sign-in failed.");
              setUser(res.user);
              await onSignedInRef.current({
                user: res.user,
                created: Boolean(res.created),
              });
            } catch (error) {
              toast.error(
                (error as ApiError)?.message ??
                  (error instanceof Error
                    ? error.message
                    : "Google sign-in failed"),
              );
            } finally {
              setBusy(false);
            }
          },
          onError: (message) => toast.error(message),
        });
      } catch {
        // Providers unreachable or GIS blocked — keep email-code only.
        if (!cancelled) setVisible(false);
      }
    }

    void setup();
    return () => {
      cancelled = true;
    };
  }, [disabled, setUser]);

  if (!visible) return null;

  return (
    <div className="space-y-3">
      <div
        ref={hostRef}
        className={busy || disabled ? "pointer-events-none opacity-60" : ""}
        aria-busy={busy || undefined}
      />
      <div className="flex items-center gap-3 text-[11px] tracking-wide text-[#B08C7D] uppercase">
        <span className="h-px flex-1 bg-[#F2DACE]" />
        or
        <span className="h-px flex-1 bg-[#F2DACE]" />
      </div>
    </div>
  );
}

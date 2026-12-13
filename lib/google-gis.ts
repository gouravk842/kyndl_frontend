/**
 * Thin wrapper around Google Identity Services (GIS) for One-Tap / button
 * sign-in. Loads the script once, then renders a button that returns an
 * ID token for our `/auth/oauth/google/login` endpoint.
 */

const GIS_SRC = "https://accounts.google.com/gsi/client";

type CredentialResponse = { credential?: string };

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: CredentialResponse) => void;
    ux_mode?: "popup" | "redirect";
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      logo_alignment?: "left" | "center";
      width?: number;
    },
  ) => void;
  prompt?: () => void;
};

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

let scriptPromise: Promise<void> | null = null;

export function loadGoogleGis(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Sign-In is browser-only."));
  }
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Could not load Google Sign-In.")),
      );
      if (window.google?.accounts?.id) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load Google Sign-In."));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export async function renderGoogleButton(
  parent: HTMLElement,
  opts: {
    clientId: string;
    onCredential: (idToken: string) => void;
    onError?: (message: string) => void;
    width?: number;
  },
): Promise<void> {
  await loadGoogleGis();
  const id = window.google?.accounts?.id;
  if (!id) {
    opts.onError?.("Google Sign-In is unavailable.");
    return;
  }

  parent.replaceChildren();
  id.initialize({
    client_id: opts.clientId,
    callback: (response) => {
      if (response.credential) {
        opts.onCredential(response.credential);
      } else {
        opts.onError?.("Google did not return a sign-in token.");
      }
    },
    ux_mode: "popup",
    auto_select: false,
    cancel_on_tap_outside: true,
  });
  id.renderButton(parent, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "pill",
    width: opts.width ?? Math.min(parent.clientWidth || 320, 400),
  });
}

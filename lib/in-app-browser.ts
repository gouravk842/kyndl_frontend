/**
 * Detect common in-app browsers (Instagram, WhatsApp, Facebook, etc.).
 * Google Sign-In is blocked or broken in many of these; hide that button
 * and keep email-code as the path that always works.
 */
const IN_APP_RE =
  /FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|LinkedInApp|Snapchat|Pinterest|MicroMessenger|musical_ly|BytedanceWebview|TikTok/i;

export function isInAppBrowser(
  userAgent: string = typeof navigator !== "undefined"
    ? navigator.userAgent
    : "",
): boolean {
  if (!userAgent) return false;
  return IN_APP_RE.test(userAgent);
}

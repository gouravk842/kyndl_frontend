/**
 * Client-side product event names. Keep these stable — they feed the
 * funnel dashboards. Backend ingest accepts any well-formed name; this
 * file is the single place frontend call sites should import from.
 */
export const ANALYTICS_EVENTS = {
  /** Guest or signed-in visitor opened an experience builder. */
  BUILDER_OPENED: "builder.opened",
  /** The Save & send / sign-in sheet was shown. */
  BUILDER_SIGNIN_SHOWN: "builder.signin_shown",
  /** Guest draft was uploaded and attached to an account. */
  BUILDER_DRAFT_CLAIMED: "builder.draft_claimed",
  /** Checkout (Razorpay) was opened to publish a creation. */
  CHECKOUT_STARTED: "checkout.started",
} as const;

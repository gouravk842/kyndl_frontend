import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { COOKIE_NAMES } from "@/constants/cookies";

/**
 * Server-only bridge to the Django API. The browser never talks to Django
 * directly — it calls the same-origin `/api/auth/*` route handlers, which use
 * these helpers to forward requests to Django and translate Django's
 * bearer-tokens-in-body into httpOnly cookies (and back).
 *
 * `NEXT_PUBLIC_API_URL` already points at the Django API root (e.g.
 * `http://localhost:8000/api/v1`). Django requires trailing slashes, so every
 * path passed here must end with one.
 */
const DJANGO_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
).replace(/\/$/, "");

const isProd = process.env.NODE_ENV === "production";

// Cookie lifetimes mirror the backend JWT defaults (access 60m, refresh 7d).
// The access cookie may expire before the refresh cookie; that is fine — the
// browser api client transparently rotates it via `/api/auth/refresh`.
const ACCESS_MAX_AGE = 60 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

const baseCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
};

/** Readable companion to the httpOnly tokens — client JS gates the /me probe. */
const signedInCookieOptions = {
  httpOnly: false,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
};

const REQUEST_ID_HEADER = "X-Request-ID";
const REQUEST_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

export interface DjangoResult {
  status: number;
  /** Parsed JSON body, or null when Django returned no content. */
  body: unknown;
  /** Correlation id echoed from Django (or generated locally). */
  requestId?: string;
}

function newRequestId(): string {
  return crypto.randomUUID();
}

function isRequestId(value: string | null | undefined): value is string {
  const trimmed = value?.trim() ?? "";
  return Boolean(trimmed) && REQUEST_ID_RE.test(trimmed);
}

/**
 * Prefer the browser's ``X-Request-ID`` (via the incoming Next request) so a
 * 5xx recorded in Django shares an id with the crash UI. Fall back to a fresh
 * UUID when the caller didn't send one.
 */
async function resolveRequestId(explicit?: string): Promise<string> {
  if (isRequestId(explicit)) return explicit.trim();
  try {
    const { headers } = await import("next/headers");
    const incoming = (await headers()).get(REQUEST_ID_HEADER);
    if (isRequestId(incoming)) return incoming.trim();
  } catch {
    // Not in a request scope (scripts, tests).
  }
  return newRequestId();
}

function logDjangoFailure(args: {
  path: string;
  method: string;
  status?: number;
  requestId: string;
  error?: unknown;
}): void {
  const { path, method, status, requestId, error } = args;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : undefined;
  // Server-side Next logs go to the process stdout (platform log drain).
  console.error("[bff.django]", {
    path,
    method,
    status,
    requestId,
    message,
  });
}

function buildHeaders(init: {
  accessToken?: string;
  accept?: string;
  json?: boolean;
  requestId: string;
  extra?: Record<string, string>;
}): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: init.accept ?? "application/json",
    [REQUEST_ID_HEADER]: init.requestId,
  };
  if (init.json) {
    headers["Content-Type"] = "application/json";
  }
  if (init.accessToken) {
    headers.Authorization = `Bearer ${init.accessToken}`;
  }
  for (const [key, value] of Object.entries(init.extra ?? {})) {
    if (value) headers[key] = value;
  }
  return headers;
}

/** Call a Django endpoint and return raw bytes (for PDFs, etc.). */
export async function djangoFetchBinary(
  path: string,
  init: {
    method?: string;
    accessToken?: string;
    requestId?: string;
  } = {},
): Promise<{
  status: number;
  body: ArrayBuffer;
  contentType: string;
  contentDisposition: string;
  requestId: string;
}> {
  const method = init.method ?? "GET";
  const requestId = await resolveRequestId(init.requestId);
  const headers = buildHeaders({
    accessToken: init.accessToken,
    accept: "application/pdf, application/json",
    requestId,
  });

  try {
    const res = await fetch(`${DJANGO_BASE}${path}`, {
      method,
      headers,
      cache: "no-store",
    });
    const echoed = res.headers.get(REQUEST_ID_HEADER) || requestId;
    if (res.status >= 500) {
      logDjangoFailure({ path, method, status: res.status, requestId: echoed });
    }
    const contentType =
      res.headers.get("Content-Type") || "application/octet-stream";
    const contentDisposition = res.headers.get("Content-Disposition") || "";
    const body = await res.arrayBuffer();
    return {
      status: res.status,
      body,
      contentType,
      contentDisposition,
      requestId: echoed,
    };
  } catch (error) {
    logDjangoFailure({ path, method, requestId, error });
    throw error;
  }
}

/** Call a Django endpoint with a JSON body. `path` must include a trailing slash. */
export async function djangoFetch(
  path: string,
  init: {
    method?: string;
    body?: unknown;
    accessToken?: string;
    headers?: Record<string, string>;
    requestId?: string;
  } = {},
): Promise<DjangoResult> {
  const method = init.method ?? "POST";
  const requestId = await resolveRequestId(
    init.requestId ?? init.headers?.[REQUEST_ID_HEADER],
  );
  const headers = buildHeaders({
    accessToken: init.accessToken,
    // Only set Content-Type when we actually send a JSON body (POST/PUT/PATCH).
    json: init.body !== undefined,
    requestId,
    extra: init.headers,
  });

  try {
    const res = await fetch(`${DJANGO_BASE}${path}`, {
      method,
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });

    const echoed = res.headers.get(REQUEST_ID_HEADER) || requestId;
    if (res.status >= 500) {
      logDjangoFailure({ path, method, status: res.status, requestId: echoed });
    }

    let body: unknown = null;
    const text = await res.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = { detail: text };
      }
    }

    return { status: res.status, body, requestId: echoed };
  } catch (error) {
    logDjangoFailure({ path, method, requestId, error });
    throw error;
  }
}

export function getAccessToken(req: NextRequest): string | undefined {
  return req.cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
}

export function getRefreshToken(req: NextRequest): string | undefined {
  return req.cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;
}

/** Mirror a Django response (status + body) straight back to the browser. */
export function forward(result: DjangoResult): NextResponse {
  const headers = result.requestId
    ? { [REQUEST_ID_HEADER]: result.requestId }
    : undefined;
  if (result.body === null) {
    return new NextResponse(null, { status: result.status, headers });
  }
  return NextResponse.json(result.body, { status: result.status, headers });
}

/** Attach freshly issued JWTs as httpOnly cookies on a response. */
export function setAuthCookies(
  response: NextResponse,
  tokens: { access?: string; refresh?: string },
): NextResponse {
  if (tokens.access) {
    response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, tokens.access, {
      ...baseCookieOptions,
      maxAge: ACCESS_MAX_AGE,
    });
  }
  if (tokens.refresh) {
    response.cookies.set(COOKIE_NAMES.REFRESH_TOKEN, tokens.refresh, {
      ...baseCookieOptions,
      maxAge: REFRESH_MAX_AGE,
    });
  }
  if (tokens.access || tokens.refresh) {
    response.cookies.set(COOKIE_NAMES.SIGNED_IN, "1", {
      ...signedInCookieOptions,
      maxAge: REFRESH_MAX_AGE,
    });
  }
  return response;
}

/** Clear both auth cookies (logout / failed refresh). */
export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, "", {
    ...baseCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(COOKIE_NAMES.REFRESH_TOKEN, "", {
    ...baseCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(COOKIE_NAMES.SIGNED_IN, "", {
    ...signedInCookieOptions,
    maxAge: 0,
  });
  return response;
}

interface TokenPayload {
  access?: string;
  refresh?: string;
  user?: unknown;
}

/**
 * Turn a Django token response (`{access, refresh, user}`) into a browser
 * response: on success, set the httpOnly auth cookies and return `{user}`;
 * otherwise forward Django's error verbatim.
 */
export function sessionResponse(result: DjangoResult): NextResponse {
  if (result.status >= 200 && result.status < 300) {
    const payload = (result.body ?? {}) as TokenPayload & {
      created?: boolean;
    };
    const body: Record<string, unknown> = { user: payload.user ?? null };
    // Passwordless email-code verify reports whether this call created the
    // account; forward it so the client can tailor the post-sign-in copy.
    if (typeof payload.created === "boolean") {
      body.created = payload.created;
    }
    const response = NextResponse.json(
      body,
      result.requestId
        ? { headers: { [REQUEST_ID_HEADER]: result.requestId } }
        : undefined,
    );
    return setAuthCookies(response, {
      access: payload.access,
      refresh: payload.refresh,
    });
  }
  return forward(result);
}

export function jsonError(
  status: number,
  detail: string,
  code = "error",
): NextResponse {
  return NextResponse.json({ detail, code }, { status });
}

/** Safely read a JSON request body, returning {} on empty/invalid input. */
export async function readJson(
  req: NextRequest,
): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    return text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

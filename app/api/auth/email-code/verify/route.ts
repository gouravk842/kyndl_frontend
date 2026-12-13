import type { NextRequest } from "next/server";

import { djangoFetch, readJson, sessionResponse } from "@/lib/server/django";

/** Redeem an emailed sign-in code; the BFF sets the auth cookies. */
export async function POST(req: NextRequest) {
  const body = await readJson(req);
  const result = await djangoFetch("/auth/email-code/verify/", { body });
  return sessionResponse(result);
}

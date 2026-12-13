import type { NextRequest } from "next/server";

import { djangoFetch, readJson, sessionResponse } from "@/lib/server/django";

type RouteContext = { params: Promise<{ provider: string }> };

/** Exchange a provider credential for a Kyndl session (cookies). */
export async function POST(req: NextRequest, context: RouteContext) {
  const { provider } = await context.params;
  const body = await readJson(req);
  const result = await djangoFetch(`/auth/oauth/${provider}/login/`, { body });
  return sessionResponse(result);
}

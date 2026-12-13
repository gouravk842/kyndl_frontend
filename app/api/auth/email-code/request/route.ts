import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { djangoFetch, readJson } from "@/lib/server/django";

/** Forward a sign-in code request. No session is established yet. */
export async function POST(req: NextRequest) {
  const body = await readJson(req);
  const result = await djangoFetch("/auth/email-code/request/", { body });
  return NextResponse.json(result.body, { status: result.status });
}

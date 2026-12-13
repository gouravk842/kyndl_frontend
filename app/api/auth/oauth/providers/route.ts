import { NextResponse } from "next/server";

import { djangoFetch } from "@/lib/server/django";

/** List OAuth providers enabled on the API (no auth required). */
export async function GET() {
  const result = await djangoFetch("/auth/oauth/providers/", { method: "GET" });
  return NextResponse.json(result.body, { status: result.status });
}

import { NextResponse } from "next/server";
import { db } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Public read: published properties by id (used by the Saved page). */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
  if (!ids.length) return NextResponse.json({ items: [] });
  const { items } = await db.listProperties({ ids, pageSize: 50 });
  return NextResponse.json({ items });
}

import { NextRequest, NextResponse } from "next/server";
import { fetchGoogleTrends } from "@/lib/trends";

export async function GET(req: NextRequest) {
  const geo = req.nextUrl.searchParams.get("geo") || "US";
  const { items, source } = await fetchGoogleTrends(geo);
  return NextResponse.json(
    {
      geo: geo.toUpperCase(),
      source,
      fetchedAt: new Date().toISOString(),
      items,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
      },
    }
  );
}

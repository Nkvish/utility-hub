import { NextRequest, NextResponse } from "next/server";
import type { TrendItem } from "@/lib/blogTypes";
import {
  buildBlogPostFromTrend,
  buildCustomTopicTrend,
  maybePolishWithGemini,
} from "@/lib/blogGenerator";
import { fetchGoogleTrends } from "@/lib/trends";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      trend?: TrendItem;
      topic?: string;
      geo?: string;
    };

    const geo = (body.geo || body.trend?.geo || "US").toUpperCase();
    let trend: TrendItem | null = null;

    if (body.trend && body.trend.title) {
      trend = body.trend;
    } else if (body.topic && body.topic.trim().length >= 2) {
      // Check if topic matches a live trend first for richer RSS context
      const live = await fetchGoogleTrends(geo);
      const match = live.items.find(
        (i) => i.title.toLowerCase() === body.topic!.trim().toLowerCase()
      );
      trend = match ?? buildCustomTopicTrend(body.topic.trim(), geo);
    }

    if (!trend) {
      return NextResponse.json(
        { error: "Provide a trend object or topic string." },
        { status: 400 }
      );
    }

    const basePost = buildBlogPostFromTrend(
      trend,
      body.trend ? "rss-live" : "custom"
    );
    const finalPost = await maybePolishWithGemini(trend, basePost);

    return NextResponse.json({ post: finalPost });
  } catch {
    return NextResponse.json(
      { error: "Could not generate blog article." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getStats, incrementStat } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = getStats();
    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = body.action;
    const amount = Number(body.amount) || 1;

    let updatedStats;

    if (action === "visit") {
      updatedStats = incrementStat("visits", amount);
    } else if (action === "view_price") {
      updatedStats = incrementStat("priceViews", amount);
    } else if (action === "calculate_trade") {
      updatedStats = incrementStat("tradesCalculated", amount);
    } else if (action === "view_altar") {
      updatedStats = incrementStat("altarViews", amount);
    } else if (action === "view_ritual") {
      updatedStats = incrementStat("ritualViews", amount);
    } else {
      // Just return current stats if no valid action
      updatedStats = getStats();
    }

    return NextResponse.json(updatedStats, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("POST /api/stats error:", error);
    return NextResponse.json({ error: "Failed to update stats" }, { status: 500 });
  }
}

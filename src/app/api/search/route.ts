import { NextRequest, NextResponse } from "next/server";
import { getRawPrices, getItemCategory } from "@/lib/prices";
import { matchItemName } from "@/lib/search";
import { searchBloodMagic } from "@/lib/bloodmagic/search";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q") || "";
    const limit = Math.min(30, Math.max(5, parseInt(searchParams.get("limit") || "15")));

    if (!query.trim()) {
      return NextResponse.json({ items: [], bloodMagic: [] });
    }

    const allItems = getRawPrices();

    // Score all items strictly by name
    const scored = allItems
      .map((item) => ({
        item,
        category: getItemCategory(item),
        score: matchItemName(item.name, item.customName, query),
      }))
      .filter((entry) => entry.score > 0);

    // Sort by best score descending, then by name
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (a.item.name || "").localeCompare(b.item.name || "", "ru");
    });

    const results = scored.slice(0, limit).map((s) => ({
      ...s.item,
      category: s.category,
      matchScore: s.score,
    }));

    // Search Blood Magic Altars and Rituals
    const bmResults = searchBloodMagic(query);

    return NextResponse.json({
      items: results,
      bloodMagic: bmResults.slice(0, 10),
    });
  } catch (error) {
    console.error("Global search API error:", error);
    return NextResponse.json({ error: "Ошибка поиска" }, { status: 500 });
  }
}

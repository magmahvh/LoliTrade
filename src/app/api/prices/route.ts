import { NextRequest, NextResponse } from "next/server";
import { queryPrices } from "@/lib/prices";
import { PriceQueryParams } from "@/types/price";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const params: PriceQueryParams = {
      search: searchParams.get("search") || "",
      category: (searchParams.get("category") as PriceQueryParams["category"]) || "warps",
      mod: searchParams.get("mod") || "",
      page: searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1,
      limit: searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 40,
      sortBy: (searchParams.get("sortBy") as PriceQueryParams["sortBy"]) || "name",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "asc",
    };

    const result = queryPrices(params);
    return NextResponse.json(result);
  } catch (error) {
    console.error("API error in /api/prices:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить данные" },
      { status: 500 }
    );
  }
}

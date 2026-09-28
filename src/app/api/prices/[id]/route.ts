import { NextRequest, NextResponse } from "next/server";
import { getItemById } from "@/lib/prices";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const idNum = parseInt(params.id, 10);
  if (isNaN(idNum)) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const item = getItemById(idNum);
  if (!item) {
    return NextResponse.json({ error: "Предмет не найден" }, { status: 404 });
  }

  return NextResponse.json(item);
}

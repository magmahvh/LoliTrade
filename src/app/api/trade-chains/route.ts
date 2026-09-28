import { NextRequest, NextResponse } from "next/server";
import { tradeGraph } from "@/lib/trade-graph";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    if (searchParams.get("list") === "1" || searchParams.get("all") === "1") {
      const items = tradeGraph.getAllItems();
      return NextResponse.json({ items });
    }

    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    const includeTargets = searchParams.get("targets") === "1" || !toParam;

    if (!fromParam) {
      return NextResponse.json(
        { error: "Параметр 'from' обязателен" },
        { status: 400 }
      );
    }

    const fromIdOrName = isNaN(Number(fromParam))
      ? fromParam
      : Number(fromParam);
    const fromResolved = tradeGraph.resolveItem(fromIdOrName);

    if (!fromResolved) {
      return NextResponse.json({
        from: null,
        targets: [],
        chains: [],
      });
    }

    let targets = undefined;
    if (includeTargets) {
      targets = tradeGraph.getReachableTargets(fromIdOrName);
    }

    let chains: ReturnType<typeof tradeGraph.findTradeChains> = [];
    let toResolved = null;

    if (toParam) {
      const toIdOrName = isNaN(Number(toParam)) ? toParam : Number(toParam);
      toResolved = tradeGraph.resolveItem(toIdOrName);
      if (toResolved) {
        chains = tradeGraph.findTradeChains(fromIdOrName, toIdOrName, 4);
      }
    }

    return NextResponse.json({
      from: fromResolved.info,
      to: toResolved?.info || null,
      chains,
      targets,
    });
  } catch (error) {
    console.error("Trade chains API error:", error);
    return NextResponse.json(
      { error: "Ошибка расчета цепочек обмена" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inputs: Array<{ id?: number | null; name?: string; qty?: number }> = body.inputs || [];
    const toParam = body.to;

    if (!inputs || inputs.length === 0) {
      return NextResponse.json({ error: "Не выбраны ресурсы A" }, { status: 400 });
    }

    let toResolved = null;
    if (toParam !== undefined && toParam !== null && toParam !== "") {
      const toIdOrName = isNaN(Number(toParam)) ? toParam : Number(toParam);
      toResolved = tradeGraph.resolveItem(toIdOrName);
    }

    // For each input, resolve and calculate chains to target if target is provided
    const results = inputs.map((inp) => {
      const idOrName = inp.id ?? inp.name;
      const resolved = idOrName !== undefined && idOrName !== null
        ? tradeGraph.resolveItem(isNaN(Number(idOrName)) ? idOrName : Number(idOrName))
        : null;
      const qty = Math.max(1, Number(inp.qty) || 1);

      let chains: ReturnType<typeof tradeGraph.findTradeChains> = [];
      let outputQty = 0;

      if (resolved && toResolved) {
        chains = tradeGraph.findTradeChains(
          resolved.info.id ?? resolved.info.name,
          toResolved.info.id ?? toResolved.info.name,
          4
        );
        if (chains.length > 0) {
          outputQty = qty * chains[0].totalRate;
        }
      }

      return {
        inputItem: resolved?.info || (inp.name ? { id: inp.id ?? null, name: inp.name, icon: null, imageUrl: null, key: null } : null),
        inputQty: qty,
        chains,
        outputQty: Math.round(outputQty * 1e4) / 1e4,
      };
    });

    const totalOutputQty = results.reduce(
      (acc, r) => acc + (r.chains.length > 0 ? r.outputQty : 0),
      0
    );

    // If target is not specified, compute reachable targets union from all inputs
    let targets = undefined;
    if (!toResolved) {
      const targetMap = new Map<string, any>();
      for (const inp of inputs) {
        const idOrName = inp.id ?? inp.name;
        if (!idOrName) continue;
        const tList = tradeGraph.getReachableTargets(
          isNaN(Number(idOrName)) ? idOrName : Number(idOrName)
        );
        for (const t of tList) {
          const key = t.name.toLowerCase().trim();
          if (!targetMap.has(key)) {
            targetMap.set(key, t);
          } else {
            const existing = targetMap.get(key);
            if (t.distance < existing.distance) {
              targetMap.set(key, t);
            }
          }
        }
      }
      targets = Array.from(targetMap.values()).sort(
        (a, b) => a.distance - b.distance || a.name.localeCompare(b.name, "ru")
      );
    }

    return NextResponse.json({
      target: toResolved?.info || null,
      results,
      totalOutputQty: Math.round(totalOutputQty * 1e4) / 1e4,
      targets,
    });
  } catch (error) {
    console.error("Trade chains POST API error:", error);
    return NextResponse.json({ error: "Ошибка расчета обмена" }, { status: 500 });
  }
}

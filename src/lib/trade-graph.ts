import { getRawPrices } from "./prices";
import { PriceItem } from "@/types/price";

export interface GraphItemInfo {
  id: number | null;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  key: string | null;
  section?: string;
}

export interface TradeChainStep {
  fromItem: GraphItemInfo;
  toItem: GraphItemInfo;
  fromQty: number;
  toQty: number;
  rate: number; // toQty / fromQty
}

export interface TradeChain {
  steps: TradeChainStep[];
  totalRate: number;
  length: number;
}

export interface ReachableTarget extends GraphItemInfo {
  distance: number;
}

interface Edge {
  target: string;
  fromQty: number;
  toQty: number;
  rate: number;
  fromItem: GraphItemInfo;
  toItem: GraphItemInfo;
}

class TradeGraph {
  private adj = new Map<string, Edge[]>();
  private itemsByName = new Map<string, PriceItem>();
  private itemsById = new Map<number, PriceItem>();
  private initialized = false;

  private init() {
    if (this.initialized) return;

    const allPrices = getRawPrices();
    const warps = allPrices.filter(
      (x) => x.section !== "Цены в монетах" && x.section !== "Услуги"
    );

    for (const it of warps) {
      const norm = it.name.toLowerCase().trim();
      this.itemsByName.set(norm, it);
      this.itemsById.set(it.id, it);
    }

    const ALIASES: Record<string, string> = {
      "череп скелета иссуш.": "череп скелета-иссушителя",
    };
    for (const [alias, real] of Object.entries(ALIASES)) {
      const realItem = this.itemsByName.get(real);
      if (realItem) {
        this.itemsByName.set(alias, realItem);
      }
    }

    const addEdgeSafe = (
      u: string,
      v: string,
      fromQty: number,
      toQty: number,
      fromInfo: GraphItemInfo,
      toInfo: GraphItemInfo
    ) => {
      if (u === v) return;
      if (!this.adj.has(u)) this.adj.set(u, []);
      const edges = this.adj.get(u)!;
      const rate = toQty / fromQty;
      const existing = edges.find(
        (e) => e.target === v && Math.abs(e.rate - rate) < 1e-6
      );
      if (!existing) {
        edges.push({
          target: v,
          fromQty,
          toQty,
          rate,
          fromItem: fromInfo,
          toItem: toInfo,
        });
      }
    };

    for (const it of warps) {
      const u = it.name.toLowerCase().trim();
      const qU = Math.max(1, Number(it.qty) || 1);
      const uInfo: GraphItemInfo = {
        id: it.id,
        name: it.name,
        icon: it.icon,
        imageUrl: it.imageUrl,
        key: it.key,
        section: it.section,
      };

      for (const ex of it.exchanges || []) {
        if (ex.coin) continue;
        const v = ex.name.toLowerCase().trim();
        const qV = Math.max(1, Number(ex.qty) || 1);
        const vMatched = this.itemsByName.get(v);

        const vInfo: GraphItemInfo = {
          id: vMatched ? vMatched.id : null,
          name: vMatched ? vMatched.name : ex.name,
          icon: ex.icon || (vMatched ? vMatched.icon : null),
          imageUrl: ex.imageUrl || (vMatched ? vMatched.imageUrl : null),
          key: ex.key || (vMatched ? vMatched.key : null),
          section: vMatched ? vMatched.section : "Обмен",
        };

        // Forward: it -> ex (rate: qV / qU)
        addEdgeSafe(u, v, qU, qV, uInfo, vInfo);
        // Reverse: ex -> it (rate: qU / qV)
        addEdgeSafe(v, u, qV, qU, vInfo, uInfo);
      }
    }

    this.initialized = true;
  }

  public getAllItems(): GraphItemInfo[] {
    this.init();
    const result: GraphItemInfo[] = [];
    const seen = new Set<string>();

    this.itemsById.forEach((it) => {
      const key = it.name.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        result.push({
          id: it.id,
          name: it.name,
          icon: it.icon,
          imageUrl: it.imageUrl,
          key: it.key,
          section: it.section,
        });
      }
    });

    result.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    return result;
  }

  public resolveItem(identifier: number | string): {
    key: string;
    info: GraphItemInfo;
  } | null {
    this.init();

    if (typeof identifier === "number") {
      const it = this.itemsById.get(identifier);
      if (it) {
        return {
          key: it.name.toLowerCase().trim(),
          info: {
            id: it.id,
            name: it.name,
            icon: it.icon,
            imageUrl: it.imageUrl,
            key: it.key,
            section: it.section,
          },
        };
      }
    }

    const norm = String(identifier).toLowerCase().trim();
    const it = this.itemsByName.get(norm);
    if (it) {
      return {
        key: norm,
        info: {
          id: it.id,
          name: it.name,
          icon: it.icon,
          imageUrl: it.imageUrl,
          key: it.key,
          section: it.section,
        },
      };
    }

    if (this.adj.has(norm)) {
      // Find info from incoming edges
      const allAdjLists = Array.from(this.adj.values());
      for (const edges of allAdjLists) {
        const found = edges.find((e: Edge) => e.target === norm);
        if (found) {
          return {
            key: norm,
            info: found.toItem,
          };
        }
      }
      return {
        key: norm,
        info: {
          id: null,
          name: String(identifier),
          icon: null,
          imageUrl: null,
          key: null,
          section: "Обмен",
        },
      };
    }

    return null;
  }

  private bfsDistances(startKey: string): Map<string, number> {
    const dist = new Map<string, number>([[startKey, 0]]);
    const queue: string[] = [startKey];
    let head = 0;

    while (head < queue.length) {
      const curr = queue[head++];
      const d = dist.get(curr)!;
      const neighbors = this.adj.get(curr) || [];
      for (const edge of neighbors) {
        if (!dist.has(edge.target)) {
          dist.set(edge.target, d + 1);
          queue.push(edge.target);
        }
      }
    }

    return dist;
  }

  public getReachableTargets(identifier: number | string): ReachableTarget[] {
    this.init();
    const resolved = this.resolveItem(identifier);
    if (!resolved) return [];

    const startKey = resolved.key;
    const dist = this.bfsDistances(startKey);

    const results: ReachableTarget[] = [];
    const distEntries = Array.from(dist.entries());
    for (const [targetKey, distance] of distEntries) {
      if (targetKey === startKey) continue;
      const targetResolved = this.resolveItem(targetKey);
      if (targetResolved) {
        results.push({
          ...targetResolved.info,
          distance,
        });
      }
    }

    // Sort by distance (direct 1 step first, then 2 steps...), then by Russian name
    results.sort((a, b) => {
      if (a.distance !== b.distance) return a.distance - b.distance;
      return a.name.localeCompare(b.name, "ru");
    });

    return results;
  }

  public findTradeChains(
    fromIdentifier: number | string,
    toIdentifier: number | string,
    maxChains = 4,
    maxDepth = 6
  ): TradeChain[] {
    this.init();

    const fromResolved = this.resolveItem(fromIdentifier);
    const toResolved = this.resolveItem(toIdentifier);

    if (!fromResolved || !toResolved) return [];
    if (fromResolved.key === toResolved.key) return [];

    const startKey = fromResolved.key;
    const targetKey = toResolved.key;

    // 1. Precompute shortest distances from start and to target
    const distFromStart = this.bfsDistances(startKey);
    if (!distFromStart.has(targetKey)) return [];
    const shortestDist = distFromStart.get(targetKey)!;
    if (shortestDist > maxDepth) return [];

    const distToTarget = this.bfsDistances(targetKey);
    const maxAllowedLen = Math.min(shortestDist + 1, maxDepth);

    // 2. DFS with strict distance pruning (guaranteed O(1) memory and instant ms completion)
    const results: TradeChain[] = [];
    const visited = new Set<string>([startKey]);
    let exploredCount = 0;
    const startTime = Date.now();

    const dfs = (curr: string, currentSteps: Edge[]) => {
      if (results.length >= maxChains) return;
      if (++exploredCount > 3000 || Date.now() - startTime > 80) return; // Hard performance caps

      if (curr === targetKey && currentSteps.length > 0) {
        let totalRate = 1;
        for (const s of currentSteps) totalRate *= s.rate;

        results.push({
          steps: currentSteps.map((s) => ({
            fromItem: s.fromItem,
            toItem: s.toItem,
            fromQty: s.fromQty,
            toQty: s.toQty,
            rate: s.rate,
          })),
          totalRate: Math.round(totalRate * 1e6) / 1e6,
          length: currentSteps.length,
        });
        return;
      }

      if (currentSteps.length >= maxAllowedLen) return;

      const neighbors = this.adj.get(curr) || [];
      for (const edge of neighbors) {
        const next = edge.target;
        if (visited.has(next)) continue;

        // Prune any branch that cannot reach the target within maxAllowedLen
        const remainingDist = distToTarget.get(next);
        if (
          remainingDist === undefined ||
          currentSteps.length + 1 + remainingDist > maxAllowedLen
        ) {
          continue;
        }

        visited.add(next);
        currentSteps.push(edge);
        dfs(next, currentSteps);
        currentSteps.pop();
        visited.delete(next);

        if (results.length >= maxChains) break;
      }
    };

    dfs(startKey, []);
    return results;
  }
}

export const tradeGraph = new TradeGraph();

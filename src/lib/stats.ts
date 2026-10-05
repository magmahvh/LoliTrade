import fs from "fs";
import path from "path";

export interface SiteStats {
  visits: number;
  priceViews: number;
  tradesCalculated: number;
  altarViews: number;
  ritualViews: number;
  updatedAt: string;
}

const STATS_FILE = path.join(process.cwd(), "stats.json");

let memoryStats: SiteStats | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function getInitialStats(): SiteStats {
  return {
    visits: 0,
    priceViews: 0,
    tradesCalculated: 0,
    altarViews: 0,
    ritualViews: 0,
    updatedAt: new Date().toISOString(),
  };
}

function loadStatsFromDisk(): SiteStats {
  try {
    if (fs.existsSync(STATS_FILE)) {
      const content = fs.readFileSync(STATS_FILE, "utf-8");
      const parsed = JSON.parse(content);
      return {
        visits: Math.max(0, Number(parsed.visits) || 0),
        priceViews: Math.max(0, Number(parsed.priceViews) || 0),
        tradesCalculated: Math.max(0, Number(parsed.tradesCalculated) || 0),
        altarViews: Math.max(0, Number(parsed.altarViews) || 0),
        ritualViews: Math.max(0, Number(parsed.ritualViews) || 0),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch (err) {
    console.error("Error reading stats.json:", err);
  }
  return getInitialStats();
}

function saveStatsToDisk(stats: SiteStats): Promise<void> {
  writeQueue = writeQueue
    .then(async () => {
      try {
        const json = JSON.stringify(stats, null, 2);
        await fs.promises.writeFile(STATS_FILE, json, "utf-8");
      } catch (err) {
        console.error("Error writing stats.json:", err);
      }
    })
    .catch((err) => {
      console.error("Write queue error for stats.json:", err);
    });
  return writeQueue;
}

export function getStats(): SiteStats {
  if (!memoryStats) {
    memoryStats = loadStatsFromDisk();
  }
  return { ...memoryStats };
}

export function incrementStat(
  type: "visits" | "priceViews" | "tradesCalculated" | "altarViews" | "ritualViews",
  amount: number = 1
): SiteStats {
  if (!memoryStats) {
    memoryStats = loadStatsFromDisk();
  }

  const inc = Math.max(1, Math.floor(amount || 1));
  memoryStats[type] = (memoryStats[type] || 0) + inc;
  memoryStats.updatedAt = new Date().toISOString();

  saveStatsToDisk(memoryStats);

  return { ...memoryStats };
}

// Custom event name for instant client-side synchronization
export const STATS_UPDATE_EVENT = "loli_stats_updated";

export interface StatsData {
  visits: number;
  priceViews: number;
  tradesCalculated: number;
  altarViews: number;
  ritualViews: number;
}

export function recordStat(
  action: "visit" | "view_price" | "calculate_trade" | "view_altar" | "view_ritual",
  amount: number = 1
) {
  if (typeof window === "undefined") return;

  // Fire optimistic local event so the footer increments immediately
  window.dispatchEvent(
    new CustomEvent(STATS_UPDATE_EVENT, {
      detail: { action, amount },
    })
  );

  // Send update to server in background
  fetch("/api/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, amount }),
  }).catch((err) => {
    console.error("Failed to record stat:", err);
  });
}

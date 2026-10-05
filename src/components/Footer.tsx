"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Users, ArrowRightLeft, Tag, Droplet, Sparkles } from "lucide-react";
import { STATS_UPDATE_EVENT, recordStat, StatsData } from "@/lib/client-stats";
import { useSearch } from "@/context/SearchContext";

function formatStatNumber(num: number | undefined): string {
  if (num === undefined || isNaN(num)) return "0";
  return num.toLocaleString("ru-RU");
}

export function Footer() {
  const { activeTab } = useSearch();
  const isBloodMagic = activeTab === "bloodmagic";

  const [stats, setStats] = useState<StatsData>({
    visits: 0,
    priceViews: 0,
    tradesCalculated: 0,
    altarViews: 0,
    ritualViews: 0,
  });
  const [loading, setLoading] = useState(true);
  const isVisitingRecorded = useRef(false);

  // Fetch current stats from server
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats", {
        cache: "no-store",
        headers: { "Pragma": "no-cache" }
      });
      if (!res.ok) return;
      const data: StatsData = await res.json();
      setStats((prev) => ({
        visits: Math.max(prev.visits, data.visits || 0),
        priceViews: Math.max(prev.priceViews, data.priceViews || 0),
        tradesCalculated: Math.max(prev.tradesCalculated, data.tradesCalculated || 0),
        altarViews: Math.max(prev.altarViews, data.altarViews || 0),
        ritualViews: Math.max(prev.ritualViews, data.ritualViews || 0),
      }));
    } catch (err) {
      console.error("Failed to fetch site stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Record visit if 1 hour has passed since last recorded visit
  useEffect(() => {
    const ONE_HOUR_MS = 60 * 60 * 1000;

    const checkAndRecordVisit = () => {
      try {
        const lastVisitStr = localStorage.getItem("loli_trade_last_visit_time");
        const now = Date.now();
        if (!lastVisitStr || isNaN(Number(lastVisitStr)) || now - Number(lastVisitStr) >= ONE_HOUR_MS) {
          localStorage.setItem("loli_trade_last_visit_time", String(now));
          recordStat("visit", 1);
        }
      } catch {
        if (!isVisitingRecorded.current) {
          recordStat("visit", 1);
        }
      }
      isVisitingRecorded.current = true;
    };

    checkAndRecordVisit();
    fetchStats();

    // Poll every 10 seconds for real-time synchronization
    const interval = setInterval(fetchStats, 10000);

    // Also refresh & check visit on tab visibility change
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkAndRecordVisit();
        fetchStats();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [fetchStats]);

  // Listen to local actions for instant optimistic updates
  useEffect(() => {
    const handleLocalUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        action: "visit" | "view_price" | "calculate_trade" | "view_altar" | "view_ritual";
        amount?: number;
      };
      const inc = detail?.amount || 1;

      setStats((prev) => {
        if (detail.action === "visit") {
          return { ...prev, visits: prev.visits + inc };
        }
        if (detail.action === "view_price") {
          return { ...prev, priceViews: prev.priceViews + inc };
        }
        if (detail.action === "calculate_trade") {
          return { ...prev, tradesCalculated: prev.tradesCalculated + inc };
        }
        if (detail.action === "view_altar") {
          return { ...prev, altarViews: (prev.altarViews || 0) + inc };
        }
        if (detail.action === "view_ritual") {
          return { ...prev, ritualViews: (prev.ritualViews || 0) + inc };
        }
        return prev;
      });
    };

    window.addEventListener(STATS_UPDATE_EVENT, handleLocalUpdate);
    return () => {
      window.removeEventListener(STATS_UPDATE_EVENT, handleLocalUpdate);
    };
  }, []);

  return (
    <footer className="w-full border-t border-zinc-900 bg-zinc-950/90 backdrop-blur-md mt-auto transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {/* Real-time counters grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          
          {/* Card 1: Visits */}
          <div className="relative group overflow-hidden rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/90 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform duration-200">
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                    Заходов за все время
                  </div>
                  <div className="text-lg sm:text-xl font-bold font-mono text-zinc-100 mt-0.5 tracking-tight">
                    {loading && stats.visits === 0 ? (
                      <span className="inline-block w-16 h-5 bg-zinc-800 animate-pulse rounded" />
                    ) : (
                      formatStatNumber(stats.visits)
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* Subtle glow edge */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Card 2: Price Views OR Blood Magic Altars Viewed */}
          {isBloodMagic ? (
            <div
              key="altar-views"
              className="relative group overflow-hidden rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/90 shadow-2xs animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 group-hover:scale-105 transition-transform duration-200">
                    <Droplet className="w-4.5 h-4.5 fill-rose-500/30" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                      Просмотрено алтарей:
                    </div>
                    <div className="text-lg sm:text-xl font-bold font-mono text-zinc-100 mt-0.5 tracking-tight">
                      {loading && stats.altarViews === 0 ? (
                        <span className="inline-block w-16 h-5 bg-zinc-800 animate-pulse rounded" />
                      ) : (
                        formatStatNumber(stats.altarViews)
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rose-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ) : (
            <div
              key="price-views"
              className="relative group overflow-hidden rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/90 shadow-2xs animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform duration-200">
                    <Tag className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                      Цен на предметы посмотрено
                    </div>
                    <div className="text-lg sm:text-xl font-bold font-mono text-zinc-100 mt-0.5 tracking-tight">
                      {loading && stats.priceViews === 0 ? (
                        <span className="inline-block w-16 h-5 bg-zinc-800 animate-pulse rounded" />
                      ) : (
                        formatStatNumber(stats.priceViews)
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}

          {/* Card 3: Trades Calculated OR Blood Magic Rituals Viewed */}
          {isBloodMagic ? (
            <div
              key="ritual-views"
              className="relative group overflow-hidden rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/90 shadow-2xs animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform duration-200">
                    <Sparkles className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                      Просмотрено ритуалов:
                    </div>
                    <div className="text-lg sm:text-xl font-bold font-mono text-zinc-100 mt-0.5 tracking-tight">
                      {loading && stats.ritualViews === 0 ? (
                        <span className="inline-block w-16 h-5 bg-zinc-800 animate-pulse rounded" />
                      ) : (
                        formatStatNumber(stats.ritualViews)
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ) : (
            <div
              key="trades-calculated"
              className="relative group overflow-hidden rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/90 shadow-2xs animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform duration-200">
                    <ArrowRightLeft className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400">
                      Обменов посчитано
                    </div>
                    <div className="text-lg sm:text-xl font-bold font-mono text-zinc-100 mt-0.5 tracking-tight">
                      {loading && stats.tradesCalculated === 0 ? (
                        <span className="inline-block w-16 h-5 bg-zinc-800 animate-pulse rounded" />
                      ) : (
                        formatStatNumber(stats.tradesCalculated)
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}

        </div>
      </div>
    </footer>
  );
}

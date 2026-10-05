"use client";

import React, { useState, useRef, useEffect } from "react";
import { AltarTab } from "./AltarTab";
import { RitualsTab } from "./RitualsTab";
import { Droplet, Flame, Sparkles } from "lucide-react";
import { useSearch } from "@/context/SearchContext";

export type BloodMagicSubtab = "altar" | "rituals";

const SUBTABS = [
  { id: "altar" as const, label: "Алтарь", icon: Flame },
  { id: "rituals" as const, label: "Ритуалы", icon: Sparkles },
];

export function BloodMagicDashboard({ isActive = false }: { isActive?: boolean }) {
  const { bloodMagicTarget } = useSearch();
  const [subtab, setSubtab] = useState<BloodMagicSubtab>("altar");
  const [targetTier, setTargetTier] = useState<number | undefined>(undefined);
  const [targetRitualKey, setTargetRitualKey] = useState<string | undefined>(undefined);

  // Sync navigation when target is selected in search
  useEffect(() => {
    if (bloodMagicTarget) {
      setSubtab(bloodMagicTarget.subtab);
      if (bloodMagicTarget.tier) {
        setTargetTier(bloodMagicTarget.tier);
      }
      if (bloodMagicTarget.ritualKey) {
        setTargetRitualKey(bloodMagicTarget.ritualKey);
      }
    }
  }, [bloodMagicTarget]);

  const subtabsContainerRef = useRef<HTMLDivElement | null>(null);
  const subtabButtonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const updateIndicator = () => {
    const activeIndex = SUBTABS.findIndex((t) => t.id === subtab);
    const activeEl = subtabButtonsRef.current[activeIndex >= 0 ? activeIndex : 0];
    if (activeEl && activeEl.offsetWidth > 0) {
      setIndicatorStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    }
  };

  useEffect(() => {
    updateIndicator();
    const raf1 = requestAnimationFrame(updateIndicator);
    const raf2 = requestAnimationFrame(() => {
      requestAnimationFrame(updateIndicator);
    });

    const container = subtabsContainerRef.current;
    if (!container) {
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    const observer = new ResizeObserver(() => {
      updateIndicator();
    });
    observer.observe(container);
    window.addEventListener("resize", updateIndicator);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      observer.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [subtab, isActive]);

  const isPillActive = indicatorStyle.opacity > 0 && indicatorStyle.width > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Banner */}
      <div className="bloodmagic-banner relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-950/40 via-zinc-900/60 to-zinc-950/80 border border-rose-950/60 p-4 sm:p-6 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bloodmagic-avatar w-12 h-12 rounded-xl bg-gradient-to-br from-rose-600/30 to-red-950/60 border border-rose-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-rose-950/40">
              <Droplet className="w-6 h-6 text-rose-500 fill-rose-500 drop-shadow-[0_2px_8px_rgba(244,63,94,0.5)]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-zinc-100 tracking-tight">
                  Blood Magic
                </h2>
                <span className="bloodmagic-badge px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-rose-950/80 text-rose-300 border border-rose-800/60">
                  Кровавая магия
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                Интерактивная 3D-структура алтаря 1–6 уровней и ритуалы Blood Magic.
              </p>
            </div>
          </div>

          {/* 2 Subtabs Switcher with Animated Sliding Pill */}
          <div
            ref={subtabsContainerRef}
            className="bloodmagic-subtabs-bar relative flex items-center p-1 rounded-xl bg-zinc-950/80 border border-zinc-800 self-start sm:self-center shrink-0 shadow-inner"
          >
            {/* Animated sliding background pill */}
            <div
              className={`bloodmagic-pill absolute top-1 bottom-1 bg-rose-950/90 border border-rose-500/60 rounded-lg shadow-xs pointer-events-none ${
                isPillActive ? "transition-all duration-200 ease-out" : "opacity-0"
              }`}
              style={{
                left: `${indicatorStyle.left}px`,
                width: `${indicatorStyle.width}px`,
                opacity: indicatorStyle.opacity,
              }}
            />

            {SUBTABS.map((tab, idx) => {
              const isSelected = subtab === tab.id;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    subtabButtonsRef.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setSubtab(tab.id);
                    const el = subtabButtonsRef.current[idx];
                    if (el && el.offsetWidth > 0) {
                      setIndicatorStyle({
                        left: el.offsetLeft,
                        width: el.offsetWidth,
                        opacity: 1,
                      });
                    }
                  }}
                  className={`bloodmagic-subtab-btn relative z-10 flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer select-none active:scale-95 ${
                    isSelected
                      ? "text-white font-semibold"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isSelected ? "text-rose-400" : "text-zinc-500"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Subtab Content with DOM preservation to prevent lag and preserve 3D view state */}
      <div className={subtab === "altar" ? "block animate-slide-up-fade" : "hidden"}>
        <AltarTab
          isActive={isActive && subtab === "altar"}
          targetTier={targetTier}
        />
      </div>
      <div className={subtab === "rituals" ? "block animate-slide-up-fade" : "hidden"}>
        <RitualsTab
          isActive={isActive && subtab === "rituals"}
          targetRitualKey={targetRitualKey}
          onSelectAltarTier={(tier) => {
            setSubtab("altar");
            setTargetTier(tier);
          }}
        />
      </div>
    </div>
  );
}

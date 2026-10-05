"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { RITUALS } from "@/data/bloodmagic/rituals.data";
import type { Ritual, RuneKind } from "@/types/bloodmagic";
import { getRitualVoxels } from "@/lib/bloodmagic/voxels";
import { formatLP } from "@/lib/bloodmagic/lp";
import { recordStat } from "@/lib/client-stats";
import { ThreeVoxelViewer } from "./ThreeVoxelViewer";
import { RITUAL_GUIDES } from "@/data/bloodmagic/ritualGuides.data";
import { RitualDetailsModal } from "./RitualDetailsModal";

const RUNE_CONFIG: Record<RuneKind, { label: string; badgeClass: string }> = {
  water: { label: "Вода", badgeClass: "bg-blue-950/60 text-blue-300 border-blue-800/60" },
  fire: { label: "Огонь", badgeClass: "bg-orange-950/60 text-orange-300 border-orange-800/60" },
  earth: { label: "Земля", badgeClass: "bg-emerald-950/60 text-emerald-300 border-emerald-800/60" },
  air: { label: "Воздух", badgeClass: "bg-sky-950/60 text-sky-200 border-sky-800/60" },
  dusk: { label: "Сумрак", badgeClass: "bg-purple-950/60 text-purple-300 border-purple-800/60" },
  dawn: { label: "Свет", badgeClass: "bg-amber-950/60 text-amber-200 border-amber-800/60" },
  blank: { label: "Обычный", badgeClass: "bg-zinc-800/60 text-zinc-300 border-zinc-700/60" },
};

interface RitualsTabProps {
  isActive?: boolean;
  targetRitualKey?: string;
  onSelectAltarTier?: (tier: number) => void;
}

export function RitualsTab({ isActive = true, targetRitualKey, onSelectAltarTier }: RitualsTabProps) {
  const [crystalFilter, setCrystalFilter] = useState<number | null>(null);
  const [selectedRitualKey, setSelectedRitualKey] = useState<string>(targetRitualKey || RITUALS[0]?.key || "");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const lastRecordedRitual = useRef<string | null>(null);

  // Sync selected ritual from target
  useEffect(() => {
    if (targetRitualKey) {
      setSelectedRitualKey(targetRitualKey);
    }
  }, [targetRitualKey]);

  // Track ritual views
  useEffect(() => {
    if (!isActive || !selectedRitualKey) return;
    if (lastRecordedRitual.current !== selectedRitualKey) {
      lastRecordedRitual.current = selectedRitualKey;
      recordStat("view_ritual");
    }
  }, [selectedRitualKey, isActive]);

  const { totalCount, weakCount, awakenedCount } = useMemo(() => {
    let weak = 0;
    let awakened = 0;
    for (const r of RITUALS) {
      if (r.crystalLevel === 1) weak++;
      else if (r.crystalLevel === 2) awakened++;
    }
    return { totalCount: RITUALS.length, weakCount: weak, awakenedCount: awakened };
  }, []);

  const filteredRituals = useMemo(() => {
    return RITUALS.filter((r) => {
      if (crystalFilter !== null && r.crystalLevel !== crystalFilter) return false;
      return true;
    });
  }, [crystalFilter]);

  const selectedRitual: Ritual = useMemo(() => {
    return (
      filteredRituals.find((r) => r.key === selectedRitualKey) ||
      filteredRituals[0] ||
      RITUALS[0]
    );
  }, [filteredRituals, selectedRitualKey]);

  const voxels = useMemo(() => {
    return selectedRitual ? getRitualVoxels(selectedRitual) : [];
  }, [selectedRitual]);

  const runeEntries = useMemo(() => {
    if (!selectedRitual) return [];
    return (Object.entries(selectedRitual.runeBreakdown) as [RuneKind, number][]).filter(
      ([, count]) => count > 0
    );
  }, [selectedRitual]);

  return (
    <div className="space-y-4">
      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Compact list of rituals */}
        <div className="bloodmagic-card lg:col-span-4 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden flex flex-col h-[580px]">
          {/* Header tabs stretched full width across top of card */}
          <div className="relative grid grid-cols-3 border-b border-zinc-800/80 bg-zinc-950/60 rounded-t-2xl overflow-hidden shrink-0">
            {/* Smooth animated sliding background pill */}
            <div
              className="bloodmagic-crystal-pill absolute inset-y-0 left-0 w-1/3 bg-rose-950/70 border-b-2 border-rose-500 shadow-inner transition-transform duration-200 ease-out pointer-events-none"
              style={{
                transform: `translateX(${crystalFilter === null ? 0 : crystalFilter === 1 ? 100 : 200}%)`,
              }}
            />

            <button
              type="button"
              onClick={() => setCrystalFilter(null)}
              className={`bloodmagic-crystal-tab relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2 text-xs font-medium transition-colors duration-150 cursor-pointer select-none min-w-0 border-r border-zinc-800/80 ${
                crystalFilter === null
                  ? "text-white font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30"
              }`}
            >
              <span className="truncate">Все</span>
              <span className={`text-[10px] sm:text-[11px] font-mono shrink-0 px-1 py-0.2 rounded transition-colors duration-150 ${
                crystalFilter === null ? "text-rose-300 font-semibold" : "text-zinc-500"
              }`}>
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCrystalFilter(1)}
              className={`bloodmagic-crystal-tab relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2 text-xs font-medium transition-colors duration-150 cursor-pointer select-none min-w-0 border-r border-zinc-800/80 ${
                crystalFilter === 1
                  ? "text-white font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30"
              }`}
              title="Слабый кристалл активации"
            >
              <img
                src="/bloodmagic/items/alchemicalwizardry/activationCrystalWeak.png"
                alt=""
                className={`w-3.5 h-3.5 object-contain pixelated shrink-0 transition-transform duration-150 ${
                  crystalFilter === 1 ? "scale-110" : "scale-100"
                }`}
                style={{ imageRendering: "pixelated" }}
              />
              <span className="truncate">Слабый</span>
              <span className={`text-[10px] sm:text-[11px] font-mono shrink-0 px-1 py-0.2 rounded transition-colors duration-150 ${
                crystalFilter === 1 ? "text-rose-300 font-semibold" : "text-zinc-500"
              }`}>
                {weakCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCrystalFilter(2)}
              className={`bloodmagic-crystal-tab relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2 text-xs font-medium transition-colors duration-150 cursor-pointer select-none min-w-0 ${
                crystalFilter === 2
                  ? "text-white font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30"
              }`}
              title="Пробуждённый кристалл активации"
            >
              <img
                src="/bloodmagic/items/alchemicalwizardry/activationCrystalAwakened.png"
                alt=""
                className={`w-3.5 h-3.5 object-contain pixelated shrink-0 transition-transform duration-150 ${
                  crystalFilter === 2 ? "scale-110" : "scale-100"
                }`}
                style={{ imageRendering: "pixelated" }}
              />
              <span className="truncate">Пробужд.</span>
              <span className={`text-[10px] sm:text-[11px] font-mono shrink-0 px-1 py-0.2 rounded transition-colors duration-150 ${
                crystalFilter === 2 ? "text-rose-300 font-semibold" : "text-zinc-500"
              }`}>
                {awakenedCount}
              </span>
            </button>
          </div>

          <div
            key={crystalFilter ?? "all"}
            className="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-0.5 no-scrollbar animate-content-fade"
          >
            {filteredRituals.length === 0 && (
              <div className="py-8 text-center text-xs text-zinc-500">
                Нет ритуалов
              </div>
            )}

            {filteredRituals.map((r) => {
              const isSelected = selectedRitual?.key === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setSelectedRitualKey(r.key)}
                  className={`bloodmagic-ritual-btn w-full flex items-center justify-between p-2 rounded-xl text-left transition-all duration-150 cursor-pointer active:scale-[0.99] ${
                    isSelected
                      ? "active bg-rose-950/80 border border-rose-500/60 text-white shadow-xs"
                      : "hover:bg-zinc-800/50 border border-transparent text-zinc-300"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                      <img
                        src={
                          r.crystalLevel === 1
                            ? "/bloodmagic/items/alchemicalwizardry/activationCrystalWeak.png"
                            : "/bloodmagic/items/alchemicalwizardry/activationCrystalAwakened.png"
                        }
                        alt=""
                        className="w-3.5 h-3.5 shrink-0 pixelated"
                        style={{ imageRendering: "pixelated" }}
                      />
                      <span className="truncate">{r.name_en}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="bloodmagic-rune-badge text-[10px] font-mono px-1 py-0.2 rounded bg-zinc-950/60 text-zinc-400 border border-zinc-800/60">
                      {r.runeCount}р
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Area: Selected Ritual 3D View and Details */}
        {selectedRitual ? (
          <div className="lg:col-span-8 space-y-3">
            {/* Header info */}
            <div className="bloodmagic-card p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
              <div key={`header-${selectedRitual.key}`} className="flex flex-wrap items-center justify-between gap-3 animate-content-fade">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-zinc-100 break-words">
                    {selectedRitual.name_en}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="bloodmagic-stat-badge px-2.5 py-1 rounded-lg bg-zinc-950/70 border border-zinc-800 text-xs font-mono text-rose-400">
                    Активация: <strong className="text-zinc-100">{formatLP(selectedRitual.activation_LP)}</strong> LP
                  </div>

                  {selectedRitual.upkeep_LP_per_tick > 0 && (
                    <div className="bloodmagic-stat-badge px-2.5 py-1 rounded-lg bg-zinc-950/70 border border-zinc-800 text-xs font-mono text-amber-400">
                      Расход: <strong className="text-zinc-100">{formatLP(selectedRitual.upkeep_LP_per_tick)}</strong> LP/т
                    </div>
                  )}
                </div>
              </div>

              {/* Purpose Box with neat details link */}
              {selectedRitual.purpose_ru && (
                <div
                  key={`purpose-${selectedRitual.key}`}
                  className="bloodmagic-purpose-box p-2.5 sm:p-3 rounded-xl bg-zinc-950/50 border border-zinc-800/60 text-xs text-zinc-300 animate-content-fade flex items-center justify-between gap-3"
                >
                  <div className="leading-relaxed flex-1">
                    {selectedRitual.purpose_ru}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDetailsOpen(true)}
                    className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-200 font-medium shrink-0 flex items-center gap-1 cursor-pointer transition-colors no-underline select-none"
                    title="Читать подробное описание"
                  >
                    <span>Подробнее</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              )}

              {/* 3D Structure Viewer */}
              <ThreeVoxelViewer blocks={voxels} height={380} />

              {/* Runes Composition */}
              <div key={`runes-${selectedRitual.key}`} className="flex flex-wrap items-center gap-1.5 text-xs pt-1 animate-content-fade">
                <span className="text-zinc-500 font-medium mr-1">Руны:</span>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-medium bg-red-950/60 text-red-200 border-red-800/70">
                  Мастер-камень: 1
                </span>

                {runeEntries.map(([kind, count]) => (
                  <span
                    key={kind}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-medium ${RUNE_CONFIG[kind].badgeClass}`}
                  >
                    {RUNE_CONFIG[kind].label}: {count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 p-12 text-center text-zinc-500 bg-zinc-900/20 border border-zinc-800/60 rounded-2xl">
            Выберите ритуал из списка
          </div>
        )}
      </div>

      {/* Detailed Guide Modal */}
      {selectedRitual && (
        <RitualDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          ritual={selectedRitual}
          guide={RITUAL_GUIDES[selectedRitual.key]}
        />
      )}
    </div>
  );
}

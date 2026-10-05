"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { tierBuildList, unlocksAtTier } from "@/lib/bloodmagic/progression";
import { getAltarVoxels } from "@/lib/bloodmagic/voxels";
import { formatLP } from "@/lib/bloodmagic/lp";
import { recordStat } from "@/lib/client-stats";
import { ThreeVoxelViewer } from "./ThreeVoxelViewer";
import { Box } from "lucide-react";

const TIER_DATA = [
  { tier: 1, name: "Слабый", orb: "/bloodmagic/items/alchemicalwizardry/WeakBloodOrb.png" },
  { tier: 2, name: "Ученика", orb: "/bloodmagic/items/alchemicalwizardry/ApprenticeBloodOrb.png" },
  { tier: 3, name: "Мага", orb: "/bloodmagic/items/alchemicalwizardry/MagicianBloodOrb.png" },
  { tier: 4, name: "Мастера", orb: "/bloodmagic/items/alchemicalwizardry/MasterBloodOrb.png" },
  { tier: 5, name: "Архимага", orb: "/bloodmagic/items/alchemicalwizardry/ArchmageBloodOrb.png" },
  { tier: 6, name: "Трансцендентный", orb: "/bloodmagic/items/alchemicalwizardry/TranscendentBloodOrb.png" },
] as const;

interface AltarTabProps {
  isActive?: boolean;
  targetTier?: number;
}

export function AltarTab({ isActive = true, targetTier }: AltarTabProps) {
  const [selectedTier, setSelectedTier] = useState<number>(targetTier || 1);
  const lastRecordedTier = useRef<number | null>(null);

  // Sync selected tier from search navigation target
  useEffect(() => {
    if (targetTier && targetTier >= 1 && targetTier <= 6) {
      setSelectedTier(targetTier);
    }
  }, [targetTier]);

  // Track altar views
  useEffect(() => {
    if (!isActive) return;
    if (lastRecordedTier.current !== selectedTier) {
      lastRecordedTier.current = selectedTier;
      recordStat("view_altar");
    }
  }, [selectedTier, isActive]);

  const buildData = useMemo(() => tierBuildList(selectedTier), [selectedTier]);
  const unlocks = useMemo(() => unlocksAtTier(selectedTier), [selectedTier]);
  const voxels = useMemo(() => getAltarVoxels(selectedTier), [selectedTier]);

  return (
    <div className="space-y-4">
      {/* Tier Selector Pills with authentic Blood Orb icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {TIER_DATA.map(({ tier, orb }) => {
          const isSelected = selectedTier === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`bloodmagic-tier-btn flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs transition-all duration-200 ease-out cursor-pointer select-none active:scale-95 ${
                isSelected
                  ? "bg-rose-950/80 border-rose-500 text-white shadow-md shadow-rose-950/40 ring-1 ring-rose-500/40 font-semibold"
                  : "bg-zinc-900/60 hover:bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white"
              }`}
            >
              <img
                src={orb}
                alt=""
                className={`w-5 h-5 object-contain pixelated shrink-0 transition-transform duration-200 ease-out ${
                  isSelected ? "scale-110" : "scale-100 group-hover:scale-105"
                }`}
                style={{ imageRendering: "pixelated" }}
              />
              <span className="font-semibold whitespace-nowrap">Тир {tier}</span>
            </button>
          );
        })}
      </div>

      {/* Main 3D Model Display Card */}
      <div className="bloodmagic-card p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-4">
        {/* Header with Title + Orb */}
        <div key={`header-${selectedTier}`} className="flex flex-wrap items-center justify-between gap-3 animate-content-fade">
          <h3 className="text-base sm:text-lg font-bold text-zinc-100">
            Кровавый алтарь {selectedTier}-го уровня
          </h3>

          {unlocks.orb && (
            <div className="bloodmagic-stat-badge flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 text-xs">
              {unlocks.orb.icon && (
                <img
                  src={"/" + unlocks.orb.icon}
                  alt=""
                  className="w-5 h-5 object-contain pixelated"
                  style={{ imageRendering: "pixelated" }}
                />
              )}
              <span className="font-semibold text-zinc-200">{unlocks.orb.name_ru}</span>
              <span className="text-rose-400 font-mono text-[11px]">
                {formatLP(unlocks.orb.capacity_LP)} LP
              </span>
            </div>
          )}
        </div>

        {/* 3D Structure Viewer */}
        <ThreeVoxelViewer blocks={voxels} height={420} />

        {/* Required Materials Badges */}
        <div key={`materials-${selectedTier}`} className="animate-content-fade">
          {selectedTier === 1 && (
            <div className="flex items-center gap-2 pt-1 text-xs">
              <span className="text-zinc-500 font-medium mr-1 flex items-center gap-1">
                <Box className="w-3.5 h-3.5 text-rose-400" />
                Блоки структуры:
              </span>
              <span className="bloodmagic-material-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-300 text-xs">
                Базовый алтарь (без дополнительных рун)
              </span>
            </div>
          )}

          {selectedTier > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-zinc-500 font-medium mr-1 flex items-center gap-1">
                <Box className="w-3.5 h-3.5 text-rose-400" />
                Блоки структуры:
              </span>

              {buildData.bloodRunes > 0 && (
                <span className="bloodmagic-material-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-200 font-mono">
                  <span>Руны:</span>
                  <strong className="text-rose-400">{buildData.bloodRunes}</strong>
                  {buildData.upgradeSlots > 0 && buildData.upgradeSlots < buildData.bloodRunes && (
                    <span className="text-amber-400 text-[10px] ml-0.5">
                      (★{buildData.upgradeSlots})
                    </span>
                  )}
                </span>
              )}

              {buildData.glowstone > 0 && (
                <span className="bloodmagic-material-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-200 font-mono">
                  <span>Глоустоун:</span>
                  <strong className="text-amber-300">{buildData.glowstone}</strong>
                </span>
              )}

              {buildData.beacons > 0 && (
                <span className="bloodmagic-material-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-200 font-mono">
                  <span>Маяки:</span>
                  <strong className="text-cyan-300">{buildData.beacons}</strong>
                </span>
              )}

              {buildData.structural.map((item) => (
                <span
                  key={item.ref}
                  className="bloodmagic-material-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/60 border border-zinc-800 text-zinc-200 font-mono"
                >
                  <span>{item.name_ru}:</span>
                  <strong className="text-rose-300">{item.count}</strong>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

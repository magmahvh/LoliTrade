"use client";

import React, { useState, useEffect } from "react";
import { PriceItem } from "@/types/price";
import { ReachableTarget, TradeChain } from "@/lib/trade-graph";
import { ItemImage } from "./ItemImage";
import { ResourcePickerModal } from "./ResourcePickerModal";
import { BaseModal } from "./BaseModal";
import { X, Calculator, Coins, Plus, GitBranch, Loader2 } from "lucide-react";
import { formatItemQty } from "@/lib/format";
import { recordStat } from "@/lib/client-stats";

interface TradeModalProps {
  item: PriceItem | null;
  onClose: () => void;
}

export function parseQuantity(raw: string | number): number {
  if (!raw) return 1;
  const str = raw.toString().toLowerCase().trim().replace(/,/g, ".");
  if (!str) return 1;
  const parts = str.split(/[\s+]+/).filter(Boolean);
  let total = 0;
  let parsedAny = false;

  for (const part of parts) {
    const match = part.match(/^([\d.]+)([a-zа-яё]*)$/);
    if (match) {
      const num = parseFloat(match[1]);
      if (!isNaN(num)) {
        const suffix = match[2];
        let multiplier = 1;
        if (suffix) {
          if (/^[kк]+$/.test(suffix)) {
            multiplier = Math.pow(1000, suffix.length);
          } else if (suffix === "m" || suffix === "м") {
            multiplier = 1e6;
          } else if (
            suffix === "b" ||
            suffix === "б" ||
            suffix === "g" ||
            suffix === "г"
          ) {
            multiplier = 1e9;
          } else if (suffix === "t" || suffix === "т") {
            multiplier = 1e12;
          }
        }
        total += num * multiplier;
        parsedAny = true;
      }
    }
  }
  if (!parsedAny || isNaN(total) || total <= 0) return 1;
  return Math.floor(total);
}

function formatNumber(num: number): string {
  if (!num || isNaN(num)) return "0";
  if (Number.isInteger(num)) {
    return num.toLocaleString("ru-RU");
  }
  const rounded = Math.round(num * 10000) / 10000;
  return rounded.toLocaleString("ru-RU", { maximumFractionDigits: 4 });
}

export function TradeModal({ item, onClose }: TradeModalProps) {
  const [rawInput, setRawInput] = useState<string>("1");
  const [showId, setShowId] = useState<boolean>(false);
  const [displayedItem, setDisplayedItem] = useState<PriceItem | null>(item);

  useEffect(() => {
    if (item) {
      setDisplayedItem(item);
    }
  }, [item]);

  const activeItem = item || displayedItem;

  // Resource Picker & Exchange Chain state
  const [isPickerOpen, setIsPickerOpen] = useState<boolean>(false);
  const [targets, setTargets] = useState<ReachableTarget[]>([]);
  const [loadingTargets, setLoadingTargets] = useState<boolean>(false);
  const [selectedTarget, setSelectedTarget] = useState<ReachableTarget | null>(null);

  const [chains, setChains] = useState<TradeChain[]>([]);
  const [loadingChains, setLoadingChains] = useState<boolean>(false);
  const [showChain, setShowChain] = useState<boolean>(false);
  const [activeRouteIdx, setActiveRouteIdx] = useState<number>(0);

  // Reset when active item changes
  useEffect(() => {
    if (!item) {
      // Modal is closing; keep current targets and chains mounted for exit animation
      return;
    }

    setSelectedTarget(null);
    setChains([]);
    setActiveRouteIdx(0);
    setShowChain(false);

    const hasItemEx = Boolean(
      item.exchanges && item.exchanges.some((e) => !e.coin)
    );
    if (!hasItemEx) {
      setTargets([]);
      return;
    }

    let isCancelled = false;
    const fetchTargets = async () => {
      setLoadingTargets(true);
      try {
        const res = await fetch(`/api/trade-chains?from=${item.id}&targets=1`);
        if (!res.ok) throw new Error("Failed to load targets");
        const data = await res.json();
        if (!isCancelled && data.targets) {
          setTargets(data.targets);
        }
      } catch (err) {
        console.error("Error loading targets:", err);
      } finally {
        if (!isCancelled) setLoadingTargets(false);
      }
    };

    fetchTargets();

    return () => {
      isCancelled = true;
    };
  }, [item?.id]);

  // Load chains when selectedTarget changes
  useEffect(() => {
    if (!item) {
      // Modal is closing; preserve chains during exit animation
      return;
    }
    if (!selectedTarget) {
      setChains([]);
      return;
    }

    let isCancelled = false;
    const fetchChains = async () => {
      setLoadingChains(true);
      try {
        const toParam = selectedTarget.id ?? selectedTarget.name;
        const res = await fetch(
          `/api/trade-chains?from=${item.id}&to=${encodeURIComponent(toParam)}`
        );
        if (!res.ok) throw new Error("Failed to load chains");
        const data = await res.json();
        if (!isCancelled && data.chains) {
          setChains(data.chains);
          setActiveRouteIdx(0);
          if (data.chains.length > 0) {
            recordStat("calculate_trade");
          }
        }
      } catch (err) {
        console.error("Error loading chains:", err);
      } finally {
        if (!isCancelled) setLoadingChains(false);
      }
    };

    fetchChains();

    return () => {
      isCancelled = true;
    };
  }, [item?.id, selectedTarget]);

  if (!activeItem) return null;

  const multiplier = parseQuantity(rawInput);
  const itemQty = Number(activeItem.qty) || 1;
  const targetTotal = multiplier * itemQty;
  const displayId = activeItem.itemId ?? activeItem.id;

  const hasSuffix = /[a-zа-яё\s+]/i.test(rawInput);
  const hasItemExchanges = Boolean(
    activeItem.exchanges && activeItem.exchanges.some((e) => !e.coin)
  );

  const currentChain = chains[activeRouteIdx] || chains[0] || null;
  const targetQty = currentChain ? targetTotal * currentChain.totalRate : 0;

  return (
    <>
      <BaseModal
        isOpen={Boolean(item)}
        onClose={onClose}
        maxWidth="max-w-lg"
      >
        <div className="bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100">
          {/* Header - click item to reveal discreet ID */}
          <div className="p-5 border-b border-slate-200 dark:border-zinc-800/80 flex items-start justify-between gap-4">
            <div
              onClick={() => setShowId(!showId)}
              className="flex items-center gap-3.5 cursor-pointer group select-none"
              title="Нажмите, чтобы увидеть ID"
            >
              <ItemImage
                icon={activeItem.icon}
                imageUrl={activeItem.imageUrl}
                itemKey={activeItem.key}
                name={activeItem.name}
                size={48}
                className="bg-slate-100 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 group-hover:border-slate-300 dark:group-hover:border-zinc-700 transition-colors"
              />
              <div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-500 font-medium mb-0.5">
                  {activeItem.modName || activeItem.section}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-zinc-200 transition-colors">
                    {activeItem.name}
                  </h2>
                  {formatItemQty(activeItem.qty) && (
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/20 px-1.5 py-0.5 rounded shrink-0">
                      {formatItemQty(activeItem.qty)}
                    </span>
                  )}
                </div>

                {showId && (
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-500 mt-1 select-all animate-in fade-in duration-150">
                    id: {displayId}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto bg-white dark:bg-zinc-950">
            {/* Exchanges Section */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                  Рецепт обмена ({targetTotal} шт.)
                </span>

                {/* Counter */}
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-2.5 py-1 rounded-lg">
                  <Calculator className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
                  <span className="text-xs text-slate-600 dark:text-zinc-400 shrink-0">Кол-во:</span>
                  <input
                    type="text"
                    value={rawInput}
                    placeholder="1"
                    onChange={(e) => setRawInput(e.target.value)}
                    style={{ width: `${Math.max(5, rawInput.length + 3)}ch` }}
                    className="bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded px-2 py-0.5 text-center text-xs font-mono font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors min-w-[3.5rem] max-w-[14rem]"
                  />
                  {hasSuffix && (
                    <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/20 px-1.5 py-0.5 rounded">
                      = {multiplier.toLocaleString("ru-RU")}
                    </span>
                  )}
                </div>
              </div>

              {(!activeItem.exchanges || activeItem.exchanges.length === 0) ? (
                <div className="text-center py-8 border border-slate-200 dark:border-zinc-800/80 rounded-xl text-slate-500 dark:text-zinc-500 text-xs">
                  Рецепты обмена не указаны
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Default item exchanges */}
                  {activeItem.exchanges.map((ex, idx) => {
                    const isCoin = ex.coin || ex.name?.toLowerCase().includes("монет");
                    const totalQty = (Number(ex.qty) || 0) * multiplier;

                    if (isCoin) {
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center flex-shrink-0">
                              <Coins className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-300">
                              Монеты
                            </span>
                          </div>

                          <div className="text-right pl-3 flex-shrink-0">
                            <div className="flex items-center gap-1.5 font-mono font-semibold text-amber-800 dark:text-amber-300 text-sm sm:text-base">
                              <span>{totalQty.toLocaleString("ru-RU")}</span>
                              <Coins className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/90"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ItemImage
                            icon={ex.icon}
                            imageUrl={ex.imageUrl}
                            itemKey={ex.key}
                            name={ex.name}
                            size={36}
                            className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 truncate">
                              {ex.name}
                            </span>
                          </div>
                        </div>

                        <div className="text-right pl-3 flex-shrink-0">
                          <span className="text-sm font-mono font-semibold text-slate-900 dark:text-zinc-100">
                            {totalQty.toLocaleString("ru-RU")} шт.
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Extra row: "Выбрать ресурс" */}
                  {hasItemExchanges && (
                    <div className="pt-1">
                      {!selectedTarget ? (
                        <button
                          type="button"
                          onClick={() => setIsPickerOpen(true)}
                          className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-dashed border-emerald-500/40 hover:border-emerald-500 text-left transition-all duration-200 group cursor-pointer shadow-xs active:scale-[0.99]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 group-hover:scale-105 flex items-center justify-center flex-shrink-0 text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-all duration-200">
                              <Plus className="w-5 h-5 stroke-[2.5]" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 group-hover:text-emerald-800 dark:group-hover:text-emerald-200 transition-colors block">
                                Выбрать ресурс
                              </span>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                {loadingTargets
                                  ? "Загрузка доступных предметов..."
                                  : targets.length > 0
                                  ? `Доступно ${targets.length} вариантов обмена`
                                  : "Нажмите, чтобы выбрать предмет для обмена"}
                              </p>
                            </div>
                          </div>

                          <div className="text-right pl-3 flex-shrink-0">
                            <span className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg shadow-sm transition-all inline-block">
                              Выбрать
                            </span>
                          </div>
                        </button>
                      ) : (
                        <div className="space-y-1.5">
                          {/* Row for selected resource */}
                          <div
                            onClick={() => setIsPickerOpen(true)}
                            className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <ItemImage
                                icon={selectedTarget.icon}
                                imageUrl={selectedTarget.imageUrl}
                                itemKey={selectedTarget.key}
                                name={selectedTarget.name}
                                size={36}
                                className="bg-slate-100 dark:bg-zinc-900 border border-emerald-500/30 flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 truncate">
                                    {selectedTarget.name}
                                  </span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-mono">
                                    выбран
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-500 dark:text-zinc-500 truncate block">
                                  {selectedTarget.section} • Нажмите для смены
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pl-3 flex-shrink-0">
                              <div className="text-right">
                                {loadingChains ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-emerald-500 dark:text-emerald-400" />
                                ) : (
                                  <span className="text-sm font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                                    {formatNumber(targetQty)} шт.
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTarget(null);
                                  setChains([]);
                                }}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                                title="Сбросить выбор"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Маленьким шрифтом показать цепочку обмена */}
                          {currentChain && (
                            <div className="px-1 text-[11px] space-y-1.5 pt-0.5">
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => setShowChain(!showChain)}
                                  className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors font-medium cursor-pointer"
                                >
                                  <GitBranch className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span className="underline underline-offset-2 decoration-slate-300 dark:decoration-zinc-700 hover:decoration-slate-500 dark:hover:decoration-zinc-400">
                                    {showChain ? "Скрыть цепочку обмена" : "Показать цепочку обмена"}
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                                    ({currentChain.length} шага)
                                  </span>
                                </button>

                                {chains.length > 1 && showChain && (
                                  <div className="flex items-center gap-1 text-[10px]">
                                    <span className="text-slate-500 dark:text-zinc-500">Маршрут:</span>
                                    {chains.map((_, idx) => (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setActiveRouteIdx(idx)}
                                        className={`px-1.5 py-0.5 rounded font-mono ${
                                          activeRouteIdx === idx
                                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                            : "bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300"
                                        }`}
                                      >
                                        №{idx + 1}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {showChain && (
                                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 space-y-1.5 animate-in fade-in duration-150">
                                  <div className="flex flex-wrap items-center gap-1.5 text-slate-700 dark:text-zinc-300 leading-relaxed">
                                    {currentChain.steps.map((step, sIdx) => {
                                      let stepIn = targetTotal;
                                      for (let i = 0; i < sIdx; i++) {
                                        stepIn *= currentChain.steps[i].rate;
                                      }
                                      const stepOut = stepIn * step.rate;

                                      return (
                                        <React.Fragment key={sIdx}>
                                          {sIdx === 0 && (
                                            <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-zinc-200">
                                              <ItemImage
                                                icon={step.fromItem.icon}
                                                imageUrl={step.fromItem.imageUrl}
                                                itemKey={step.fromItem.key}
                                                name={step.fromItem.name}
                                                size={16}
                                                className="rounded shrink-0"
                                              />
                                              <span>{step.fromItem.name} ({formatNumber(stepIn)} шт.)</span>
                                            </span>
                                          )}
                                          <span className="inline-flex items-center text-slate-400 dark:text-zinc-600 font-mono text-[10px] px-0.5">
                                            ➔ <span className="text-slate-500 dark:text-zinc-500 mx-0.5">[{step.fromQty}:{step.toQty}]</span> ➔
                                          </span>
                                          <span
                                            className={`inline-flex items-center gap-1 font-medium ${
                                              sIdx === currentChain.steps.length - 1
                                                ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                                                : "text-slate-800 dark:text-zinc-200"
                                            }`}
                                          >
                                            <ItemImage
                                              icon={step.toItem.icon}
                                              imageUrl={step.toItem.imageUrl}
                                              itemKey={step.toItem.key}
                                              name={step.toItem.name}
                                              size={16}
                                              className="rounded shrink-0"
                                            />
                                            <span>{step.toItem.name} ({formatNumber(stepOut)} шт.)</span>
                                          </span>
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>

                                  <div className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono border-t border-slate-200 dark:border-zinc-800/60 pt-1 mt-1 flex items-center justify-between">
                                    <span>
                                      Курс: 1 {activeItem.name} = {formatNumber(currentChain.totalRate)} {selectedTarget.name}
                                    </span>
                                    <span>{currentChain.length} шага</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </BaseModal>

      {/* Modal with item names: "Выбрать ресурс" */}
      <ResourcePickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        currentItem={activeItem}
        targets={targets}
        loadingTargets={loadingTargets}
        selectedTarget={selectedTarget}
        onSelectTarget={(target) => {
          setSelectedTarget(target);
          setShowChain(false);
        }}
      />
    </>
  );
}

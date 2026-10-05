"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { GraphItemInfo, TradeChain } from "@/lib/trade-graph";
import { ItemImage } from "./ItemImage";
import { BaseModal } from "./BaseModal";
import { parseQuantity } from "./TradeModal";
import { matchItemName } from "@/lib/search";
import {
  X,
  Plus,
  Trash2,
  ArrowRightLeft,
  GitBranch,
  Loader2,
  Copy,
  Check,
  Search,
  Calculator,
  AlertCircle,
  Package,
} from "lucide-react";
import { recordStat } from "@/lib/client-stats";

interface CustomTradeInput {
  id: string;
  item: GraphItemInfo;
  rawQty: string;
}

interface CustomTradeResult {
  inputItem: GraphItemInfo | null;
  inputQty: number;
  chains: TradeChain[];
  outputQty: number;
}

interface CustomTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatNumber(num: number): string {
  if (!num || isNaN(num)) return "0";
  if (Number.isInteger(num)) {
    return num.toLocaleString("ru-RU");
  }
  const rounded = Math.round(num * 10000) / 10000;
  return rounded.toLocaleString("ru-RU", { maximumFractionDigits: 4 });
}

export function CustomTradeModal({ isOpen, onClose }: CustomTradeModalProps) {
  // All available trade items from database
  const [allItems, setAllItems] = useState<GraphItemInfo[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // Selected Resources A (multiple)
  const [inputs, setInputs] = useState<CustomTradeInput[]>([]);

  // Selected Resource B (target)
  const [targetB, setTargetB] = useState<GraphItemInfo | null>(null);

  // Calculation state
  const [results, setResults] = useState<CustomTradeResult[]>([]);
  const [totalOutput, setTotalOutput] = useState<number>(0);
  const [reachableTargets, setReachableTargets] = useState<any[]>([]);
  const [loadingCalc, setLoadingCalc] = useState(false);

  // Active route indices for each input result: Record<inputIndex, routeIndex>
  const [activeRoutes, setActiveRoutes] = useState<Record<number, number>>({});
  // Master spoiler toggle for all chains (like TradeModal showChain)
  const [showAllChains, setShowAllChains] = useState<boolean>(false);
  // Individual chain collapse state: Record<number, boolean>
  const [expandedChains, setExpandedChains] = useState<Record<number, boolean>>({});

  // Item picker state
  const [pickerMode, setPickerMode] = useState<"input" | "target" | null>(null);
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerSelectedIndex, setPickerSelectedIndex] = useState(0);
  const pickerInputRef = useRef<HTMLInputElement>(null);
  const pickerListRef = useRef<HTMLDivElement>(null);

  // Copied state for clipboard
  const [copied, setCopied] = useState(false);

  // Fetch all trade items once on mount/open
  useEffect(() => {
    if (!isOpen) return;
    if (allItems.length > 0) return;

    let isCancelled = false;
    const fetchItems = async () => {
      setLoadingItems(true);
      try {
        const res = await fetch("/api/trade-chains?list=1");
        if (!res.ok) throw new Error("Failed to load trade items");
        const data = await res.json();
        if (!isCancelled && data.items) {
          setAllItems(data.items);
        }
      } catch (err) {
        console.error("Error loading trade items list:", err);
      } finally {
        if (!isCancelled) setLoadingItems(false);
      }
    };

    fetchItems();
    return () => {
      isCancelled = true;
    };
  }, [isOpen, allItems.length]);

  // Trigger calculation whenever inputs or targetB change
  useEffect(() => {
    if (!isOpen) return;

    if (inputs.length === 0) {
      setResults([]);
      setTotalOutput(0);
      setReachableTargets([]);
      return;
    }

    const payloadInputs = inputs.map((inp) => ({
      id: inp.item.id,
      name: inp.item.name,
      qty: parseQuantity(inp.rawQty),
    }));

    let isCancelled = false;
    const calculateChains = async () => {
      setLoadingCalc(true);
      try {
        const res = await fetch("/api/trade-chains", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inputs: payloadInputs,
            to: targetB ? (targetB.id ?? targetB.name) : undefined,
          }),
        });

        if (!res.ok) throw new Error("Calculation failed");
        const data = await res.json();

        if (!isCancelled) {
          setResults(data.results || []);
          setTotalOutput(data.totalOutputQty || 0);
          if (data.targets) {
            setReachableTargets(data.targets);
          }
          if (targetB && (data.totalOutputQty > 0 || (data.results && data.results.length > 0))) {
            recordStat("calculate_trade");
          }
        }
      } catch (err) {
        console.error("Custom trade calculation error:", err);
      } finally {
        if (!isCancelled) setLoadingCalc(false);
      }
    };

    const timer = setTimeout(calculateChains, 150);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, inputs, targetB]);

  // Add an item to resources A
  const handleAddInputItem = (item: GraphItemInfo) => {
    setInputs((prev) => [
      ...prev,
      {
        id: `${item.name}-${Date.now()}-${Math.random()}`,
        item,
        rawQty: "10",
      },
    ]);
    setPickerMode(null);
  };

  // Remove an item from resources A
  const handleRemoveInput = (id: string) => {
    setInputs((prev) => prev.filter((x) => x.id !== id));
  };

  // Update quantity of an item
  const handleUpdateQty = (id: string, newQty: string) => {
    setInputs((prev) =>
      prev.map((x) => (x.id === id ? { ...x, rawQty: newQty } : x))
    );
  };

  // Copy trade summary to clipboard
  const handleCopySummary = () => {
    if (!targetB || results.length === 0) return;

    const inputsSummary = inputs
      .map((inp) => {
        const qty = parseQuantity(inp.rawQty);
        return `${qty}x ${inp.item.name}`;
      })
      .join(" + ");

    const text = `${inputsSummary} = ${formatNumber(totalOutput)}x ${targetB.name}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Filter items in picker
  const filteredPickerItems = useMemo(() => {
    if (!pickerQuery.trim()) {
      if (pickerMode === "target" && reachableTargets.length > 0) {
        return reachableTargets;
      }
      return allItems.slice(0, 50);
    }

    const scored = allItems
      .map((item) => ({
        item,
        score: matchItemName(item.name, null, pickerQuery),
      }))
      .filter((entry) => entry.score > 0);

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.item.name.localeCompare(b.item.name, "ru");
    });

    return scored.map((s) => s.item);
  }, [allItems, pickerQuery, pickerMode, reachableTargets]);

  // Reset selection index when picker query or mode changes
  useEffect(() => {
    if (pickerMode) {
      setPickerQuery("");
      setPickerSelectedIndex(0);
      setTimeout(() => {
        pickerInputRef.current?.focus();
      }, 50);
    }
  }, [pickerMode]);

  useEffect(() => {
    setPickerSelectedIndex(0);
  }, [filteredPickerItems]);

  // Scroll active item into view
  useEffect(() => {
    if (!pickerListRef.current) return;
    const activeEl = pickerListRef.current.children[pickerSelectedIndex] as HTMLElement;
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [pickerSelectedIndex]);

  const handleSelectItem = (item: GraphItemInfo) => {
    if (pickerMode === "input") {
      handleAddInputItem(item);
    } else {
      setTargetB(item);
      setPickerMode(null);
    }
  };

  const handleKeyDownPicker = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredPickerItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setPickerSelectedIndex((prev) => (prev + 1) % filteredPickerItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setPickerSelectedIndex((prev) => (prev - 1 + filteredPickerItems.length) % filteredPickerItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredPickerItems[pickerSelectedIndex]) {
        handleSelectItem(filteredPickerItems[pickerSelectedIndex]);
      }
    }
  };

  return (
    <>
      <BaseModal
        isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <div>
        {/* Header - Matching TradeModal style */}
        <div className="p-5 border-b border-slate-200 dark:border-zinc-800/80 flex items-start justify-between gap-4 bg-white dark:bg-zinc-950">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 font-medium mb-0.5">
                Калькулятор цепочек обмена
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-zinc-100">
                  Создать обмен
                </h2>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body - Matching TradeModal scroll & padding */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto no-scrollbar bg-white dark:bg-zinc-950">
          {/* Section 1: Отдаю (Ресурсы A) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                Отдаю {inputs.length > 0 && `(${inputs.length} шт.)`}
              </span>
              {inputs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setInputs([])}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
                >
                  Очистить всё
                </button>
              )}
            </div>

            {/* Inputs list with exact TradeModal card design */}
            <div className="space-y-2">
              {inputs.map((inp) => {
                const qtyVal = parseQuantity(inp.rawQty);
                const hasSuffix = /[a-zа-яё\s+]/i.test(inp.rawQty);

                return (
                  <div
                    key={inp.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ItemImage
                        icon={inp.item.icon}
                        imageUrl={inp.item.imageUrl}
                        itemKey={inp.item.key}
                        name={inp.item.name}
                        size={36}
                        className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 truncate block">
                          {inp.item.name}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-zinc-500 truncate block">
                          {inp.item.section}
                        </span>
                      </div>
                    </div>

                    {/* Counter / Quantity Input */}
                    <div className="flex items-center gap-2 pl-3 flex-shrink-0">
                      <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 px-2 py-0.5 rounded-lg">
                        <Calculator className="w-3 h-3 text-slate-400 dark:text-zinc-500 shrink-0" />
                        <input
                          type="text"
                          value={inp.rawQty}
                          placeholder="1"
                          onChange={(e) => handleUpdateQty(inp.id, e.target.value)}
                          style={{ width: `${Math.max(4, inp.rawQty.length + 1)}ch` }}
                          className="bg-transparent text-center text-xs font-mono font-medium text-slate-900 dark:text-white focus:outline-none transition-all min-w-[2.5rem] max-w-[8rem]"
                        />
                        {hasSuffix && (
                          <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/20 px-1 py-0.2 rounded">
                            ={qtyVal.toLocaleString("ru-RU")}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-mono">шт.</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveInput(inp.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-rose-400 dark:hover:bg-zinc-900 transition-colors"
                        title="Удалить"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add resource row button */}
              <button
                type="button"
                onClick={() => {
                  setPickerMode("input");
                  setPickerQuery("");
                  setTimeout(() => pickerInputRef.current?.focus(), 50);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-dashed border-emerald-500/40 hover:border-emerald-500 text-left transition-all duration-200 group cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 group-hover:scale-105 flex items-center justify-center flex-shrink-0 text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-all duration-200">
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 group-hover:text-emerald-800 dark:group-hover:text-emerald-200 transition-colors block">
                      Добавить ресурс
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      Выберите предмет, который отдаете при обмене
                    </p>
                  </div>
                </div>

                <div className="text-right pl-3 flex-shrink-0">
                  <span className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg shadow-sm transition-all inline-block">
                    Выбрать
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Section 2: Получаю (Ресурс B) */}
          <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-zinc-800/60">
            <span className="text-xs font-medium text-slate-600 dark:text-zinc-400 block mb-1.5">
              Получаю
            </span>

            {!targetB ? (
              <button
                type="button"
                onClick={() => {
                  setPickerMode("target");
                  setPickerQuery("");
                  setTimeout(() => pickerInputRef.current?.focus(), 50);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border-2 border-dashed border-indigo-500/40 hover:border-indigo-500 text-left transition-all duration-200 group cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-500/40 group-hover:scale-105 flex items-center justify-center flex-shrink-0 text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-all duration-200">
                    <Package className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 group-hover:text-indigo-800 dark:group-hover:text-indigo-200 transition-colors block">
                      Выбрать целевой ресурс B
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {inputs.length > 0 && reachableTargets.length > 0
                        ? `Доступно ${reachableTargets.length} вариантов обмена`
                        : "Нажмите, чтобы выбрать предмет для получения"}
                    </p>
                  </div>
                </div>

                <div className="text-right pl-3 flex-shrink-0">
                  <span className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg shadow-sm transition-all inline-block">
                    Выбрать
                  </span>
                </div>
              </button>
            ) : (
              /* Selected Resource B row - Matching TradeModal */
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-colors cursor-pointer group">
                <div
                  className="flex items-center gap-3 min-w-0 flex-1"
                  onClick={() => {
                    setPickerMode("target");
                    setPickerQuery("");
                    setTimeout(() => pickerInputRef.current?.focus(), 50);
                  }}
                >
                  <ItemImage
                    icon={targetB.icon}
                    imageUrl={targetB.imageUrl}
                    itemKey={targetB.key}
                    name={targetB.name}
                    size={36}
                    className="bg-slate-100 dark:bg-zinc-900 border border-emerald-500/30 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 truncate">
                        {targetB.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-500 truncate block">
                      {targetB.section} • Нажмите для смены
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-3 flex-shrink-0">
                  <div className="text-right">
                    {loadingCalc ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <span className="text-sm font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatNumber(totalOutput)} шт.
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTargetB(null);
                      setResults([]);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                    title="Сбросить выбор"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Summary & Step-by-Step Chains - Exact same design as TradeModal */}
          {targetB && results.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-zinc-800/60">
              {/* Grand Total & Copy Button */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/90">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Суммарный результат:
                  </div>
                  <div className="text-sm sm:text-base font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <span>{formatNumber(totalOutput)} шт.</span>
                    <span className="text-xs font-normal text-slate-700 dark:text-zinc-300 truncate max-w-[200px]">
                      {targetB.name}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-sm transition-all active:scale-95"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Скопировано!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Скопировать</span>
                    </>
                  )}
                </button>
              </div>

              {/* Master Collapsible Chains Spoiler */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowAllChains((prev) => !prev)}
                    className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors font-medium cursor-pointer text-xs"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="underline underline-offset-2 decoration-slate-300 dark:decoration-zinc-700 hover:decoration-slate-500 dark:hover:decoration-zinc-400">
                      {showAllChains ? "Скрыть цепочки обмена" : "Показать цепочки обмена"}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                      ({results.filter((r) => r.chains && r.chains.length > 0).length} шт.)
                    </span>
                  </button>
                </div>

                {showAllChains && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    {results.map((res, idx) => {
                      const inputItem = res.inputItem;
                      const hasChain = res.chains && res.chains.length > 0;
                      const activeRoute = activeRoutes[idx] || 0;
                      const currentChain = hasChain ? res.chains[activeRoute] || res.chains[0] : null;
                      const isChainOpen = expandedChains[idx] !== false;

                      return (
                        <div key={idx} className="space-y-1.5">
                          {/* Item Row Card - matching TradeModal */}
                          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80">
                            <div className="flex items-center gap-3 min-w-0">
                              {inputItem && (
                                <ItemImage
                                  icon={inputItem.icon}
                                  imageUrl={inputItem.imageUrl}
                                  itemKey={inputItem.key}
                                  name={inputItem.name}
                                  size={36}
                                  className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex-shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 truncate block">
                                  {formatNumber(res.inputQty)}x {inputItem?.name || "Ресурс"}
                                </span>
                                <span className="text-[10px] text-slate-500 dark:text-zinc-500 truncate block">
                                  {inputItem?.section || "Варп"}
                                </span>
                              </div>
                            </div>

                            <div className="text-right pl-3 flex-shrink-0">
                              {hasChain ? (
                                <span className="text-sm font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                                  {formatNumber(res.outputQty)} шт.
                                </span>
                              ) : (
                                <span className="text-xs text-rose-500 dark:text-rose-400 flex items-center gap-1 font-medium">
                                  <AlertCircle className="w-3 h-3" />
                                  <span>Нет обмена</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Chain Steps (Open by default inside spoiler) */}
                          {currentChain && (
                            <div className="px-1 text-[11px] space-y-1.5 pt-0.5">
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedChains((prev) => ({
                                      ...prev,
                                      [idx]: !isChainOpen,
                                    }))
                                  }
                                  className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors font-medium cursor-pointer"
                                >
                                  <GitBranch className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span className="underline underline-offset-2 decoration-slate-300 dark:decoration-zinc-700 hover:decoration-slate-500 dark:hover:decoration-zinc-400">
                                    {isChainOpen ? "Скрыть цепочку" : "Показать цепочку"}
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                                    ({currentChain.length} шага)
                                  </span>
                                </button>

                                {res.chains.length > 1 && isChainOpen && (
                                  <div className="flex items-center gap-1 text-[10px]">
                                    <span className="text-slate-500 dark:text-zinc-500">Маршрут:</span>
                                    {res.chains.map((_, rIdx) => (
                                      <button
                                        key={rIdx}
                                        type="button"
                                        onClick={() =>
                                          setActiveRoutes((prev) => ({ ...prev, [idx]: rIdx }))
                                        }
                                        className={`px-1.5 py-0.5 rounded font-mono ${
                                          activeRoute === rIdx
                                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                            : "bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300"
                                        }`}
                                      >
                                        №{rIdx + 1}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {isChainOpen && (
                                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 space-y-1.5 animate-in fade-in duration-150">
                                  <div className="flex flex-wrap items-center gap-1.5 text-slate-700 dark:text-zinc-300 leading-relaxed">
                                    {currentChain.steps.map((step, sIdx) => {
                                      let stepIn = res.inputQty;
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
                                              <span>
                                                {step.fromItem.name} ({formatNumber(stepIn)} шт.)
                                              </span>
                                            </span>
                                          )}
                                          <span className="inline-flex items-center text-slate-400 dark:text-zinc-600 font-mono text-[10px] px-0.5">
                                            ➔{" "}
                                            <span className="text-slate-500 dark:text-zinc-500 mx-0.5 font-sans">
                                              [{step.fromQty}:{step.toQty}]
                                            </span>{" "}
                                            ➔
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
                                            <span>
                                              {step.toItem.name} ({formatNumber(stepOut)} шт.)
                                            </span>
                                          </span>
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>

                                  <div className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono border-t border-slate-200 dark:border-zinc-800/60 pt-1 mt-1 flex items-center justify-between">
                                    <span>
                                      Курс: 1 {inputItem?.name} = {formatNumber(currentChain.totalRate)}{" "}
                                      {targetB.name}
                                    </span>
                                    <span>{currentChain.length} шага</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Targets Selection: If Target B is not yet selected, but inputs exist */}
          {!targetB && inputs.length > 0 && reachableTargets.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-zinc-800/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                  Доступные предметы для обмена ({reachableTargets.length})
                </span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-500">
                  Нажмите для выбора
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1 no-scrollbar">
                {reachableTargets.slice(0, 24).map((target) => (
                  <button
                    key={target.name}
                    type="button"
                    onClick={() => setTargetB(target)}
                    className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 focus:bg-slate-100 dark:bg-zinc-900/50 dark:hover:bg-zinc-800/80 dark:focus:bg-zinc-800/90 border border-slate-200 dark:border-zinc-800/80 hover:border-emerald-500/50 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/50 focus:outline-none text-left transition-all group cursor-pointer"
                  >
                    <ItemImage
                      icon={target.icon}
                      imageUrl={target.imageUrl}
                      itemKey={target.key}
                      name={target.name}
                      size={28}
                      className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-800 dark:text-zinc-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 truncate transition-colors">
                        {target.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono">
                        {target.distance} {target.distance === 1 ? "шаг" : "шага"}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </BaseModal>

    {/* Item Picker Modal (for adding Resource A or selecting Target B) */}
    <BaseModal
      isOpen={Boolean(pickerMode)}
      onClose={() => setPickerMode(null)}
      zIndex={60}
      maxWidth="max-w-lg"
    >
      <div className="flex flex-col max-h-[80vh] bg-white dark:bg-zinc-950">
        {/* Picker Header */}
        <div className="p-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-2.5 bg-white dark:bg-zinc-950">
          <Search className="w-4 h-4 text-slate-400 dark:text-zinc-400 shrink-0" />
          <input
            ref={pickerInputRef}
            type="text"
            value={pickerQuery}
            onChange={(e) => setPickerQuery(e.target.value)}
            onKeyDown={handleKeyDownPicker}
            placeholder={
              pickerMode === "input"
                ? "Поиск ресурса для добавления..."
                : "Поиск целевого предмета B..."
            }
            className="w-full bg-transparent text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setPickerMode(null)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Picker List */}
        <div
          ref={pickerListRef}
          className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-slate-100 dark:divide-zinc-900/60 no-scrollbar bg-white dark:bg-zinc-950"
        >
          {loadingItems ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-zinc-500 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500 dark:text-emerald-400" />
              <span>Загрузка предметов...</span>
            </div>
          ) : filteredPickerItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-zinc-500">
              Ничего не найдено
            </div>
          ) : (
            filteredPickerItems.map((item, pIdx) => {
              const isFocused = pIdx === pickerSelectedIndex;
              return (
                <button
                  key={`${item.name}-${item.id}`}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  onMouseEnter={() => setPickerSelectedIndex(pIdx)}
                  className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left transition-colors group cursor-pointer border ${
                    isFocused
                      ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 translate-x-0.5"
                      : "hover:bg-slate-50 dark:hover:bg-zinc-900/80 border-transparent text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ItemImage
                      icon={item.icon}
                      imageUrl={item.imageUrl}
                      itemKey={item.key}
                      name={item.name}
                      size={32}
                      className="bg-slate-100 dark:bg-zinc-900 shrink-0 border border-slate-200 dark:border-zinc-800"
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-medium truncate transition-colors ${
                          isFocused
                            ? "text-emerald-700 dark:text-emerald-300 font-semibold"
                            : "text-slate-800 dark:text-zinc-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
                        }`}
                      >
                        {item.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500 truncate">
                        {item.section}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400/80 group-hover:text-emerald-500 font-medium shrink-0">
                    Выбрать ➔
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer with keyboard hints */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-zinc-800/90 bg-slate-50 dark:bg-zinc-950/70 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-500 select-none">
          <span>
            Найдено вариантов:{" "}
            <span className="font-mono text-slate-700 dark:text-zinc-300 font-medium">
              {filteredPickerItems.length}
            </span>
          </span>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-500">
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">
                ↓
              </kbd>
              <span>навигация</span>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">
                Enter
              </kbd>
              <span>выбрать</span>
            </span>
          </div>
        </div>
      </div>
    </BaseModal>
  </>
);
}

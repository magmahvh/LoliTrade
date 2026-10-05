"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSearch } from "@/context/SearchContext";
import { ItemImage } from "./ItemImage";
import { PriceItem } from "@/types/price";
import { BloodMagicSearchResult } from "@/lib/bloodmagic/search";
import { BaseModal } from "./BaseModal";
import { Search, X, Loader2, Coins, ArrowRight, CornerDownLeft, Copy, Check, Droplet } from "lucide-react";
import { formatItemQty, formatTradeAnswer } from "@/lib/format";

interface SearchModalProps {
  onSelectItem?: (item: PriceItem) => void;
}

function SearchModalSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="p-1 space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800/40 animate-pulse"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-zinc-800/70 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div
                className="h-3.5 bg-zinc-800/70 rounded"
                style={{ width: `${Math.max(35, (i * 23) % 45 + 35)}%` }}
              />
              <div className="h-2.5 w-20 bg-zinc-800/40 rounded" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="h-5 w-24 bg-zinc-800/50 rounded-md" />
            <div className="h-5 w-16 bg-zinc-800/40 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchModal({ onSelectItem }: SearchModalProps) {
  const {
    isSearchModalOpen,
    closeSearchModal,
    setSelectedItemForModal,
    isAltPressed,
    setActiveTab,
    setBloodMagicTarget,
  } = useSearch();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PriceItem[]>([]);
  const [bmResults, setBmResults] = useState<BloodMagicSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto focus and reset input on open
  useEffect(() => {
    if (isSearchModalOpen) {
      setQuery("");
      setResults([]);
      setBmResults([]);
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  }, [isSearchModalOpen]);

  // Debounced search query
  useEffect(() => {
    if (!isSearchModalOpen) return;

    if (!query.trim()) {
      setResults([]);
      setBmResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=20`);
        if (!res.ok) throw new Error("Search failed");
        const json = await res.json();
        setResults(json.items || []);
        setBmResults(json.bloodMagic || []);
        setSelectedIndex(0);
      } catch (err) {
        console.error("Global search error:", err);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(handler);
  }, [query, isSearchModalOpen]);

  const handleClose = () => {
    closeSearchModal();
  };

  const handleSelect = (item: PriceItem) => {
    closeSearchModal();
    if (onSelectItem) {
      onSelectItem(item);
    } else {
      setSelectedItemForModal(item);
    }
  };

  const handleSelectBloodMagic = (bmItem: BloodMagicSearchResult) => {
    closeSearchModal();
    if (bmItem.type === "altar") {
      setBloodMagicTarget({ subtab: "altar", tier: bmItem.tier });
    } else {
      setBloodMagicTarget({ subtab: "rituals", ritualKey: bmItem.key });
    }
    setActiveTab("bloodmagic");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[selectedIndex]) {
        if (e.altKey || isAltPressed) {
          const text = formatTradeAnswer(results[selectedIndex]);
          navigator.clipboard.writeText(text);
          setCopiedId(results[selectedIndex].id);
          setTimeout(() => setCopiedId(null), 1200);
          return;
        }
        handleSelect(results[selectedIndex]);
      }
    }
  };

  // Scroll active item into view
  useEffect(() => {
    if (!resultsContainerRef.current) return;
    const activeEl = resultsContainerRef.current.children[selectedIndex] as HTMLElement;
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedIndex]);

  return (
    <BaseModal
      isOpen={isSearchModalOpen}
      onClose={closeSearchModal}
      maxWidth="max-w-2xl"
      align="top"
    >
      <div className="flex flex-col max-h-[75vh]">
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-zinc-800/80 bg-zinc-900/50">
          <Search className="w-5 h-5 text-zinc-400 shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Глобальный поиск предметов по названию..."
            className="flex-1 bg-transparent text-sm sm:text-base text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />

          {loading ? (
            <Loader2 className="w-4 h-4 text-zinc-400 animate-spin shrink-0 ml-2" />
          ) : query ? (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors ml-2"
              title="Очистить"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}

          <button
            onClick={handleClose}
            className="ml-2 px-2 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/70 rounded-md transition-colors"
          >
            Esc
          </button>
        </div>

        {/* Results / Empty / Initial list */}
        <div
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-2 no-scrollbar"
        >
          {loading && results.length === 0 && bmResults.length === 0 ? (
            <SearchModalSkeleton count={5} />
          ) : !query.trim() ? null : results.length === 0 && bmResults.length === 0 && !loading ? (
            <div className="py-12 text-center text-zinc-500 text-xs sm:text-sm">
              Ничего не найдено по запросу «<span className="text-zinc-300 font-medium">{query}</span>»
            </div>
          ) : (
            <div className="space-y-3">
              {/* Regular Items / Prices */}
              {results.length > 0 && (
                <div className="space-y-1">
                  {bmResults.length > 0 && (
                    <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Предметы и цены ({results.length})
                    </div>
                  )}
                  {results.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    const hasExchanges = item.exchanges && item.exchanges.length > 0;

                    return (
                      <div
                        key={`${item.id}-${idx}`}
                        onClick={(e) => {
                          if (e.altKey || isAltPressed) {
                            e.preventDefault();
                            e.stopPropagation();
                            const text = formatTradeAnswer(item);
                            navigator.clipboard.writeText(text);
                            setCopiedId(item.id);
                            setTimeout(() => setCopiedId(null), 1200);
                            return;
                          }
                          handleSelect(item);
                        }}
                        onMouseEnter={() => {
                          setSelectedIndex(idx);
                          setHoveredIdx(idx);
                        }}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className={`relative flex items-center justify-between gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? "bg-zinc-800/90 text-white shadow-sm"
                            : "hover:bg-zinc-900/60 text-zinc-300"
                        }`}
                      >
                        {/* Alt hover overlay */}
                        {isAltPressed && hoveredIdx === idx && (
                          <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 bg-emerald-950/95 border border-emerald-500/50 text-emerald-400 font-medium text-xs sm:text-sm rounded-xl backdrop-blur-xs shadow-lg animate-content-fade cursor-pointer select-none">
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-300" />
                                <span className="font-semibold text-emerald-200">Ответ скопирован в буфер!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 text-emerald-400 animate-pulse" />
                                <span>Нажмите, чтобы скопировать ответ</span>
                              </>
                            )}
                          </div>
                        )}
                        {/* Left: Icon & Name */}
                        <div className="flex items-center gap-3 min-w-0">
                          <ItemImage
                            icon={item.icon}
                            imageUrl={item.imageUrl}
                            itemKey={item.key}
                            name={item.name}
                            size={38}
                            className="bg-zinc-900 border-zinc-800 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-semibold text-zinc-100 truncate">
                                {item.name}
                              </span>
                              {formatItemQty(item.qty) && (
                                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded shrink-0">
                                  {formatItemQty(item.qty)}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                              <span className="truncate">{item.modName || item.section}</span>
                              {item.section && item.section !== item.modName && (
                                <>
                                  <span className="text-zinc-600">•</span>
                                  <span className="text-zinc-500 text-[10px]">{item.section}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Exchange summary & Enter action */}
                        <div className="flex items-center gap-3 shrink-0 pl-2">
                          {hasExchanges ? (
                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                              {item.exchanges.slice(0, 3).map((ex, i) => {
                                const isCoin = ex.coin || ex.name?.toLowerCase().includes("монет");
                                if (isCoin) {
                                  return (
                                    <div
                                      key={i}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[11px] font-mono font-medium text-amber-300"
                                    >
                                      <span>{ex.qty}</span>
                                      <Coins className="w-3 h-3 text-amber-400" />
                                    </div>
                                  );
                                }
                                return (
                                  <div
                                    key={i}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300"
                                  >
                                    <span className="font-semibold text-zinc-100">{ex.qty}</span>
                                    <span className="text-zinc-400 truncate max-w-[70px]">{ex.name}</span>
                                  </div>
                                );
                              })}
                              {item.exchanges.length > 3 && (
                                <span className="text-[10px] text-zinc-500 font-mono">
                                  +{item.exchanges.length - 3}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-zinc-600">—</span>
                          )}

                          {isSelected && (
                            <div className="hidden sm:flex items-center text-zinc-400 pl-1">
                              <CornerDownLeft className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Blood Magic Altars and Rituals Results */}
              {bmResults.length > 0 && (
                <div className="p-1 rounded-2xl bg-zinc-900/40 border border-rose-950/40 space-y-1">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400 flex items-center justify-between border-b border-rose-950/40">
                    <div className="flex items-center gap-1.5">
                      <Droplet className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      <span>Blood Magic: Алтари и Ритуалы ({bmResults.length})</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">3D Модели</span>
                  </div>

                  <div className="space-y-1 pt-1">
                    {bmResults.map((bmItem) => (
                      <div
                        key={bmItem.type === "altar" ? `bm-altar-${bmItem.tier}` : `bm-ritual-${bmItem.key}`}
                        onClick={() => handleSelectBloodMagic(bmItem)}
                        className="relative flex items-center justify-between gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-150 bg-zinc-900/60 hover:bg-rose-950/30 border border-zinc-800/80 hover:border-rose-500/50 text-zinc-200 group"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-zinc-950/80 border border-zinc-800 flex items-center justify-center shrink-0 shadow-xs">
                            <img
                              src={bmItem.type === "altar" ? bmItem.orbIcon : bmItem.crystalIcon}
                              alt=""
                              className="w-5 h-5 object-contain pixelated"
                              style={{ imageRendering: "pixelated" }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-semibold truncate text-zinc-100 group-hover:text-white">
                                {bmItem.title}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded-md font-semibold bg-rose-950/80 text-rose-300 border border-rose-800/60 uppercase shrink-0">
                                {bmItem.type === "altar" ? `Тир ${bmItem.tier}` : "Ритуал"}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                              {bmItem.type === "altar" ? bmItem.subtitle : bmItem.purpose || bmItem.name_en}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 text-xs font-medium text-rose-400 group-hover:text-rose-300 group-hover:translate-x-0.5 transition-all">
                          <span className="hidden sm:inline">Открыть 3D</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 font-mono">↑</kbd>{" "}
              <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 font-mono">↓</kbd> навигация
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 font-mono">Enter</kbd> открыть рецепт
            </span>
          </div>
          <div>
            <span>
              <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 font-mono">Esc</kbd> закрыть
            </span>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}

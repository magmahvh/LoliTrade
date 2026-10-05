"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { PriceItem, PricesApiResponse } from "@/types/price";
import { ItemImage } from "./ItemImage";
import { TradeModal } from "./TradeModal";
import { SearchModal } from "./SearchModal";
import { CustomTradeModal } from "./CustomTradeModal";
import { BloodMagicDashboard } from "./bloodmagic/BloodMagicDashboard";
import { Loader2, Coins, ChevronDown, ArrowUp, ArrowUpDown, X, Copy, Check, ArrowRightLeft } from "lucide-react";
import { useSearch } from "@/context/SearchContext";
import { formatItemQty, formatTradeAnswer } from "@/lib/format";
import { recordStat } from "@/lib/client-stats";

interface PricesDashboardProps {
  initialData?: PricesApiResponse;
}

const PAGE_SIZE = 40;

const MAIN_TABS = [
  { id: "warps", label: "Таблица варпов" },
  { id: "coins", label: "Цены в монетах" },
  { id: "services", label: "Услуги" },
  { id: "bloodmagic", label: "BloodMagic" },
] as const;

const RU_TO_EN: Record<string, string> = {
  ф: "a", ц: "w", у: "e", ы: "s", в: "d", а: "f", п: "g", р: "h", о: "j", л: "k", д: "l",
  я: "z", ч: "x", с: "c", м: "v", и: "b", т: "n", ь: "m",
  й: "q", к: "r", е: "t", н: "y", г: "u", ш: "i", щ: "o", з: "p",
};

function TableSkeletonRows({ count = 8, isCompact = false }: { count?: number; isCompact?: boolean }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <tr
          key={i}
          className="border-b border-zinc-800/40 animate-pulse"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {/* Column 1: Item */}
          <td className={isCompact ? "py-1.5 px-3" : "py-2.5 px-4"}>
            <div className={`flex items-center ${isCompact ? "gap-2" : "gap-3"}`}>
              <div
                className={`bg-zinc-800/70 rounded-lg flex-shrink-0 ${
                  isCompact ? "w-7 h-7" : "w-10 h-10"
                }`}
              />
              <div className="space-y-1.5 min-w-0 flex-1">
                <div
                  className="h-3.5 bg-zinc-800/70 rounded-md"
                  style={{ width: `${Math.max(45, (i * 37) % 50 + 40)}%` }}
                />
                <div className="h-2.5 w-12 bg-zinc-800/40 rounded" />
              </div>
            </div>
          </td>

          {/* Column 2: Mod */}
          <td className={isCompact ? "py-1.5 px-3" : "py-2.5 px-4"}>
            <div
              className="h-3 bg-zinc-800/50 rounded-md"
              style={{ width: `${Math.max(45, (i * 29) % 40 + 45)}%` }}
            />
          </td>

          {/* Column 3: Exchanges */}
          <td className={isCompact ? "py-1.5 px-3" : "py-2.5 px-4"}>
            <div className="flex items-center gap-2">
              <div className={`bg-zinc-800/50 rounded-md ${isCompact ? "h-5 w-24" : "h-6 w-32"}`} />
              <div className={`bg-zinc-800/40 rounded-md ${isCompact ? "h-5 w-20" : "h-6 w-24"}`} />
              {i % 2 === 0 && (
                <div className={`bg-zinc-800/30 rounded-md ${isCompact ? "h-5 w-16" : "h-6 w-20"}`} />
              )}
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

function MobileCardsSkeleton({ count = 6, isCompact = false }: { count?: number; isCompact?: boolean }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${
            isCompact ? "p-2 rounded-lg" : "p-3 rounded-xl"
          } bg-zinc-950/60 border border-zinc-800/60 animate-pulse`}
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div
              className={`bg-zinc-800/70 rounded-lg flex-shrink-0 ${
                isCompact ? "w-7 h-7" : "w-9 h-9"
              }`}
            />
            <div className="space-y-1.5 flex-1">
              <div
                className="h-3.5 bg-zinc-800/70 rounded"
                style={{ width: `${Math.max(40, (i * 31) % 50 + 40)}%` }}
              />
              <div className="h-2.5 w-16 bg-zinc-800/40 rounded" />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1 border-t border-zinc-800/30">
            <div className="h-5 w-28 bg-zinc-800/50 rounded-md" />
            <div className="h-5 w-20 bg-zinc-800/40 rounded-md" />
          </div>
        </div>
      ))}
    </>
  );
}

const VirtualTableRow = React.memo(function VirtualTableRow({
  item,
  onSelect,
  isCompact = false,
}: {
  item: PriceItem;
  onSelect: (item: PriceItem) => void;
  isCompact?: boolean;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isAltActive, setIsAltActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0].isIntersecting);
      },
      { root: null, rootMargin: "650px 0px 650px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Listen to Alt key dynamically only while hovered (zero global re-renders)
  useEffect(() => {
    if (!isHovered) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltActive(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltActive(false);
    };
    const handleBlur = () => setIsAltActive(false);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isHovered]);

  const handleClick = (e: React.MouseEvent) => {
    if (e.altKey || isAltActive) {
      e.preventDefault();
      e.stopPropagation();
      const text = formatTradeAnswer(item);
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
      return;
    }
    onSelect(item);
  };

  return (
    <tr
      ref={ref}
      onClick={handleClick}
      onMouseEnter={(e) => {
        setIsHovered(true);
        if (e.altKey) setIsAltActive(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsAltActive(false);
      }}
      onMouseMove={(e) => {
        if (e.altKey !== isAltActive) setIsAltActive(e.altKey);
      }}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: isCompact ? "auto 41px" : "auto 57px",
      }}
      className={`group transition-colors duration-150 ease-out cursor-pointer ${
        isAltActive
          ? "bg-emerald-950/80 border-y border-emerald-500/40"
          : "hover:bg-zinc-900/50 active:bg-zinc-900/80"
      }`}
    >
      {isVisible ? (
        <>
          {/* Column 1: Item */}
          <td className={isCompact ? "py-1 px-3" : "py-2 px-4"}>
            <div className={`flex items-center ${isCompact ? "gap-2" : "gap-3"}`}>
              <ItemImage
                icon={item.icon}
                imageUrl={item.imageUrl}
                itemKey={item.key}
                name={item.name}
                size={isCompact ? 28 : 40}
                className={`bg-zinc-900 transition-all duration-150 ease-out ${
                  isAltActive
                    ? "border-emerald-500/50 scale-105"
                    : "group-hover:border-zinc-700 group-hover:scale-105"
                }`}
              />
              <div className={`flex items-center gap-2 min-w-0 ${isCompact ? "max-w-[220px]" : "max-w-[260px]"}`}>
                <span
                  className={`font-medium transition-colors duration-150 truncate ${
                    isCompact ? "text-xs" : "text-sm"
                  } ${isAltActive ? "text-emerald-200 font-semibold" : "text-zinc-100 group-hover:text-white"}`}
                >
                  {item.name}
                </span>
                {formatItemQty(item.qty) && (
                  <span
                    className={`font-mono font-semibold rounded shrink-0 ${
                      isCompact ? "text-[10px] px-1 py-0.2" : "text-xs px-1.5 py-0.5"
                    } ${
                      isAltActive
                        ? "text-emerald-300 bg-emerald-500/20 border border-emerald-500/40"
                        : "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                    }`}
                  >
                    {formatItemQty(item.qty)}
                  </span>
                )}
              </div>
            </div>
          </td>

          {/* Column 2: Mod */}
          <td className={`${isCompact ? "py-1 px-3" : "py-2 px-4"} whitespace-nowrap`}>
            <span
              className={`${isCompact ? "text-[11px]" : "text-xs"} transition-colors ${
                isAltActive ? "text-emerald-400/80 font-medium" : "text-zinc-400"
              }`}
            >
              {item.modName || item.section}
            </span>
          </td>

          {/* Column 3: Exchanges & Alt Copy Overlay (Height is 100% locked, zero jump) */}
          <td className={`${isCompact ? "py-1 px-3" : "py-2 px-4"} relative`}>
            {/* Always rendered in DOM to preserve the exact natural height */}
            <div
              className={`flex items-center flex-wrap ${isCompact ? "gap-1" : "gap-1.5"} ${
                isAltActive ? "invisible select-none" : ""
              }`}
            >
              {item.exchanges && item.exchanges.length > 0 ? (
                item.exchanges.map((ex, i) => {
                  const isCoin =
                    ex.coin || ex.name?.toLowerCase().includes("монет");
                  if (isCoin) {
                    return (
                      <div
                        key={i}
                        className={`inline-flex items-center rounded-md bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 hover:border-amber-500/40 hover:scale-105 transition-all duration-150 ease-out shadow-xs cursor-pointer ${
                          isCompact ? "gap-1 px-1.5 py-0.5 text-[11px]" : "gap-1.5 px-2 py-0.5 text-xs"
                        }`}
                        title={`${ex.qty} монет`}
                      >
                        <Coins className={`${isCompact ? "w-3 h-3" : "w-3.5 h-3.5"} text-amber-400 flex-shrink-0 animate-pulse`} />
                        <span className={`font-mono font-semibold text-amber-300 ${isCompact ? "text-[11px]" : "text-xs"}`}>
                          {ex.qty}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={i}
                      className={`inline-flex items-center rounded-md bg-zinc-900 border border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-800/60 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150 ease-out cursor-pointer ${
                        isCompact ? "gap-1 px-1.5 py-0.5 text-[11px]" : "gap-1.5 px-2 py-0.5 text-xs"
                      }`}
                      title={`${ex.qty} × ${ex.name}`}
                    >
                      <ItemImage
                        icon={ex.icon}
                        imageUrl={ex.imageUrl}
                        itemKey={ex.key}
                        name={ex.name}
                        size={isCompact ? 18 : 22}
                        className="p-0 border-0 bg-transparent rounded-none flex-shrink-0"
                      />
                      <span className={`font-mono font-semibold text-zinc-100 ${isCompact ? "text-[11px]" : "text-xs"}`}>
                        {ex.qty}
                      </span>
                      <span className={`text-zinc-300 truncate ${isCompact ? "text-[11px] max-w-[100px]" : "text-xs max-w-[130px]"}`}>
                        {ex.name}
                      </span>
                    </div>
                  );
                })
              ) : (
                <span className="text-zinc-600 text-xs">—</span>
              )}
            </div>

            {/* Alt Copy Banner: positioned inside Column 3 without shifting layout */}
            {isAltActive && (
              <div className="absolute inset-0 flex items-center px-3 animate-content-fade">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-medium shadow-sm backdrop-blur-xs select-none">
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span className="font-semibold text-emerald-100">Ответ скопирован в буфер!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span>Нажмите, чтобы скопировать ответ</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </td>
        </>
      ) : (
        <td colSpan={3} className={isCompact ? "py-1 px-3 h-[41px]" : "py-2 px-4 h-[57px]"} />
      )}
    </tr>
  );
});

const VirtualMobileCard = React.memo(function VirtualMobileCard({
  item,
  onSelect,
  isCompact = false,
}: {
  item: PriceItem;
  onSelect: (item: PriceItem) => void;
  isCompact?: boolean;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isAltActive, setIsAltActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0].isIntersecting);
      },
      { root: null, rootMargin: "650px 0px 650px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isHovered) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltActive(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") setIsAltActive(false);
    };
    const handleBlur = () => setIsAltActive(false);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isHovered]);

  const handleClick = (e: React.MouseEvent) => {
    if (e.altKey || isAltActive) {
      e.preventDefault();
      e.stopPropagation();
      const text = formatTradeAnswer(item);
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
      return;
    }
    onSelect(item);
  };

  return (
    <div
      ref={ref}
      onClick={handleClick}
      onMouseEnter={(e) => {
        setIsHovered(true);
        if (e.altKey) setIsAltActive(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsAltActive(false);
      }}
      onMouseMove={(e) => {
        if (e.altKey !== isAltActive) setIsAltActive(e.altKey);
      }}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: isCompact ? "auto 58px" : "auto 84px",
        minHeight: isCompact ? "58px" : "84px",
      }}
      className={`relative ${
        isCompact ? "p-2 rounded-lg" : "p-3 rounded-xl"
      } bg-zinc-950/80 border border-zinc-800/80 active:bg-zinc-900 active:scale-[0.99] transition-all duration-150 cursor-pointer shadow-xs`}
    >
      {isVisible ? (
        <>
          {/* Alt hover overlay */}
          {isAltActive && (
            <div className={`absolute inset-0 z-20 flex items-center justify-center gap-2 bg-emerald-950/90 border border-emerald-500/50 text-emerald-400 font-medium text-xs sm:text-sm backdrop-blur-xs shadow-lg animate-content-fade cursor-pointer select-none ${isCompact ? "rounded-lg" : "rounded-xl"}`}>
              {copied ? (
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
          {/* Header item row */}
          <div className={`flex items-center justify-between gap-3 ${isCompact ? "mb-1.5" : "mb-2"}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <ItemImage
                icon={item.icon}
                imageUrl={item.imageUrl}
                itemKey={item.key}
                name={item.name}
                size={isCompact ? 28 : 38}
                className="bg-zinc-900 flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium text-zinc-100 text-xs sm:text-sm truncate">
                  <span className="truncate">{item.name}</span>
                  {formatItemQty(item.qty) && (
                    <span className={`font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded shrink-0 ${isCompact ? "text-[10px] px-1 py-0.2" : "text-[11px] px-1.5 py-0.2"}`}>
                      {formatItemQty(item.qty)}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {item.modName || item.section}
                </div>
              </div>
            </div>
          </div>

          {/* Compact exchanges */}
          {item.exchanges && item.exchanges.length > 0 ? (
            <div className={`flex items-center flex-wrap border-t border-zinc-900 ${isCompact ? "gap-1 pt-1.5" : "gap-1.5 pt-2"}`}>
              {item.exchanges.map((ex, i) => {
                const isCoin =
                  ex.coin || ex.name?.toLowerCase().includes("монет");
                if (isCoin) {
                  return (
                    <div
                      key={i}
                      className={`inline-flex items-center rounded bg-amber-500/10 border border-amber-500/20 text-xs ${
                        isCompact ? "gap-1 px-1.5 py-0.5 text-[11px]" : "gap-1.5 px-2 py-0.5 text-xs"
                      }`}
                      title={`${ex.qty} монет`}
                    >
                      <Coins className={`${isCompact ? "w-3 h-3" : "w-3.5 h-3.5"} text-amber-400 flex-shrink-0`} />
                      <span className={`font-mono font-semibold text-amber-300 ${isCompact ? "text-[11px]" : "text-xs"}`}>
                        {ex.qty}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={i}
                    className={`inline-flex items-center rounded bg-zinc-900 border border-zinc-800/80 text-xs ${
                      isCompact ? "gap-1 px-1.5 py-0.5 text-[11px]" : "gap-1.5 px-2 py-0.5 text-xs"
                    }`}
                  >
                    <ItemImage
                      icon={ex.icon}
                      imageUrl={ex.imageUrl}
                      itemKey={ex.key}
                      name={ex.name}
                      size={isCompact ? 17 : 20}
                      className="p-0 border-0 bg-transparent rounded-none flex-shrink-0"
                    />
                    <span className={`font-mono font-semibold text-zinc-100 ${isCompact ? "text-[11px]" : "text-xs"}`}>
                      {ex.qty}
                    </span>
                    <span className={`text-zinc-300 truncate ${isCompact ? "text-[11px] max-w-[110px]" : "text-xs max-w-[140px]"}`}>
                      {ex.name}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-[11px] text-zinc-600 pt-1">
              Обмен не указан
            </div>
          )}
        </>
      ) : (
        <div className={isCompact ? "h-[58px]" : "h-[60px]"} />
      )}
    </div>
  );
});

export function PricesDashboard({ initialData }: PricesDashboardProps) {
  const {
    search,
    setSearch,
    activeTab,
    setActiveTab,
    selectedItemForModal,
    setSelectedItemForModal,
    isSearchModalOpen,
    closeSearchModal,
  } = useSearch();

  const [items, setItems] = useState<PriceItem[]>(initialData?.items || []);
  const [mods, setMods] = useState<{ name: string; count: number }[]>(
    initialData?.mods || []
  );
  const [selectedMod, setSelectedMod] = useState<string>("all");
  const [total, setTotal] = useState<number>(initialData?.total || 0);

  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<"name" | "exchanges" | "section">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [page, setPage] = useState<number>(1);
  const [loadingInitial, setLoadingInitial] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(
    (initialData?.total || 0) > (initialData?.items.length || 0)
  );

  const [selectedItem, setSelectedItem] = useState<PriceItem | null>(null);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [isCompact, setIsCompact] = useState<boolean>(false);
  const [lensShimmerKey, setLensShimmerKey] = useState<number | null>(null);
  const [isCustomTradeOpen, setIsCustomTradeOpen] = useState<boolean>(false);

  // Modal coordination: ensure only one top-level modal is active at any time (they replace each other)
  const handleOpenTradeModal = (item: PriceItem | null) => {
    if (item) {
      setIsCustomTradeOpen(false);
      closeSearchModal();
      recordStat("view_price");
    }
    setSelectedItem(item);
  };

  const handleOpenCustomTrade = () => {
    setSelectedItem(null);
    closeSearchModal();
    setIsCustomTradeOpen(true);
  };

  // When search modal opens, close any other open modals
  useEffect(() => {
    if (isSearchModalOpen) {
      setSelectedItem(null);
      setIsCustomTradeOpen(false);
    }
  }, [isSearchModalOpen]);

  useEffect(() => {
    setMounted(true);
    try {
      if (localStorage.getItem("loli_trade_compact") === "true") {
        setIsCompact(true);
      }
    } catch {}
  }, []);

  // Secret "awesome" keyboard listener (case-insensitive, works in EN and RU layout)
  useEffect(() => {
    let buffer = "";
    const onKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input, textarea, or contentEditable
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const char = RU_TO_EN[key] || key;

      if (/^[a-z]$/.test(char)) {
        buffer = (buffer + char).slice(-7);
        if (buffer === "awesome") {
          setIsCompact((prev) => {
            const next = !prev;
            try {
              localStorage.setItem("loli_trade_compact", String(next));
            } catch {}
            return next;
          });
          setLensShimmerKey(Date.now());
          buffer = "";
        }
      } else if (key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        buffer = "";
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auto-reset shimmer effect after animation ends
  useEffect(() => {
    if (!lensShimmerKey) return;
    const timer = setTimeout(() => {
      setLensShimmerKey(null);
    }, 1050);
    return () => clearTimeout(timer);
  }, [lensShimmerKey]);

  // Sync selectedItem from SearchModal
  useEffect(() => {
    if (selectedItemForModal) {
      handleOpenTradeModal(selectedItemForModal);
      setSelectedItemForModal(null);
    }
  }, [selectedItemForModal, setSelectedItemForModal]);

  // Sliding tab indicator
  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabsButtonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  // Sliding mod indicator (left sidebar)
  const modsContainerRef = useRef<HTMLDivElement | null>(null);
  const modsContentRef = useRef<HTMLDivElement | null>(null);
  const modButtonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [modIndicatorStyle, setModIndicatorStyle] = useState({ top: 0, height: 0, opacity: 0 });

  // Dynamic smooth height animation for left sidebar mods container
  const isFirstHeightMeasure = useRef(true);
  const [containerHeight, setContainerHeight] = useState<number | undefined>(undefined);
  const [isOverflowing, setIsOverflowing] = useState<boolean>(false);
  const [enableHeightTransition, setEnableHeightTransition] = useState(false);

  useEffect(() => {
    const el = modsContentRef.current;
    if (!el) return;

    const checkHeight = () => {
      if (!modsContentRef.current) return;
      const h = modsContentRef.current.offsetHeight;
      if (h > 0) {
        const fullHeight = Math.ceil(h) + 2; // +2 for container top and bottom border (1px each)
        const maxHeight = window.innerHeight - 104; // 100vh - 6.5rem
        const overflows = fullHeight > maxHeight;

        setIsOverflowing(overflows);
        setContainerHeight(overflows ? maxHeight : fullHeight);

        if (!overflows && modsContainerRef.current) {
          modsContainerRef.current.scrollTop = 0;
        }

        if (isFirstHeightMeasure.current) {
          isFirstHeightMeasure.current = false;
          requestAnimationFrame(() => {
            setEnableHeightTransition(true);
          });
        }
      }
    };

    const observer = new ResizeObserver(() => {
      checkHeight();
    });

    observer.observe(el);
    window.addEventListener("resize", checkHeight);
    checkHeight();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", checkHeight);
    };
  }, [activeTab]);

  const observerTargetRef = useRef<HTMLDivElement | null>(null);
  const isFirstRender = useRef(true);

  // Update sliding tab indicator position
  useEffect(() => {
    const activeIndex = MAIN_TABS.findIndex((t) => t.id === activeTab);
    const activeEl = tabsButtonsRef.current[activeIndex >= 0 ? activeIndex : 0];
    if (activeEl) {
      setIndicatorStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    }
  }, [activeTab]);

  // Update sliding mod indicator position (left sidebar)
  useEffect(() => {
    const updatePosition = () => {
      const key = selectedMod.toLowerCase();
      const activeEl = modButtonsRef.current.get(key) || modButtonsRef.current.get("all");
      if (activeEl) {
        setModIndicatorStyle({
          top: activeEl.offsetTop,
          height: activeEl.offsetHeight,
          opacity: 1,
        });
      } else {
        setModIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
      }
    };

    updatePosition();
    const rafId = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(rafId);
  }, [selectedMod, mods, activeTab]);

  // Scroll listener for "Scroll to top" button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Debounce search from global header
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 200);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch Page 1 on filter changes
  const fetchPageOne = useCallback(async () => {
    if (activeTab === "bloodmagic") return;
    setLoadingInitial(true);
    try {
      const params = new URLSearchParams();
      params.set("category", activeTab);

      if (selectedMod && selectedMod !== "all") params.set("mod", selectedMod);
      if (debouncedSearch) params.set("search", debouncedSearch);
      params.set("page", "1");
      params.set("limit", String(PAGE_SIZE));
      params.set("sortBy", sortBy);
      params.set("sortOrder", sortOrder);

      const res = await fetch(`/api/prices?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load prices");
      const json: PricesApiResponse = await res.json();

      setItems(json.items);
      setTotal(json.total);
      setMods(json.mods || []);
      setPage(1);
      setHasMore(json.items.length < json.total);
    } catch (err) {
      console.error("Error loading prices:", err);
    } finally {
      setLoadingInitial(false);
    }
  }, [activeTab, selectedMod, debouncedSearch, sortBy, sortOrder]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchPageOne();
  }, [fetchPageOne]);

  // Infinite scroll load next page
  const loadMoreItems = useCallback(async () => {
    if (activeTab === "bloodmagic") return;
    if (loadingMore || loadingInitial || !hasMore) return;

    setLoadingMore(true);
    const nextPage = page + 1;

    try {
      const params = new URLSearchParams();
      params.set("category", activeTab);

      if (selectedMod && selectedMod !== "all") params.set("mod", selectedMod);
      if (debouncedSearch) params.set("search", debouncedSearch);
      params.set("page", String(nextPage));
      params.set("limit", String(PAGE_SIZE));
      params.set("sortBy", sortBy);
      params.set("sortOrder", sortOrder);

      const res = await fetch(`/api/prices?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load more prices");
      const json: PricesApiResponse = await res.json();

      setItems((prev) => {
        const nextItems = [...prev, ...json.items];
        setHasMore(nextItems.length < json.total);
        return nextItems;
      });
      setPage(nextPage);
    } catch (err) {
      console.error("Error loading more items:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, loadingInitial, hasMore, page, activeTab, selectedMod, debouncedSearch, sortBy, sortOrder]);

  // IntersectionObserver for infinite scrolling
  useEffect(() => {
    const target = observerTargetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loadingInitial) {
          loadMoreItems();
        }
      },
      { root: null, rootMargin: "350px", threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loadMoreItems, hasMore, loadingMore, loadingInitial]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId !== "bloodmagic") {
      setSelectedMod("all");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header: Sliding Tab Navigator + Sorting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800 pb-3 gap-3">
        {/* Sliding Tabs Bar */}
        <div
          ref={tabsContainerRef}
          className="relative flex items-center bg-zinc-900/70 p-1 rounded-xl border border-zinc-800/80 overflow-x-auto no-scrollbar"
        >
          {/* Animated sliding background pill */}
          <div
            className="absolute top-1 bottom-1 bg-zinc-800 border border-zinc-700/70 rounded-lg shadow-sm transition-all duration-200 ease-out pointer-events-none"
            style={{
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.opacity,
            }}
          />

          {MAIN_TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabsButtonsRef.current[idx] = el;
                }}
                onClick={() => handleTabChange(tab.id)}
                className={`relative z-10 px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap active:scale-95 select-none ${
                  isActive
                    ? "text-zinc-100 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right: Active Search Info & Sort */}
        {activeTab !== "bloodmagic" && (
          <div className="flex items-center gap-2.5 self-start sm:self-center">
            {search && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                <span className="text-zinc-500">Поиск:</span>
                <span className="font-medium text-zinc-100 truncate max-w-[120px]">{search}</span>
                <button
                  onClick={() => setSearch("")}
                  className="text-zinc-500 hover:text-zinc-300 ml-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Sort Select */}
            <div className="relative">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split("-") as [typeof sortBy, typeof sortOrder];
                  setSortBy(sb);
                  setSortOrder(so);
                }}
                className="py-1.5 pl-3 pr-8 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-medium text-zinc-200 focus:outline-none focus:border-zinc-600 transition-colors cursor-pointer appearance-none"
              >
                <option value="name-asc">Название (А - Я)</option>
                <option value="name-desc">Название (Я - А)</option>
                <option value="exchanges-desc">Больше рецептов</option>
              </select>
              <ArrowUpDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-500" />
            </div>
          </div>
        )}
      </div>

      {/* Main Layout: Fixed Left Sidebar + Main Content or Blood Magic */}
      <div className={activeTab === "bloodmagic" ? "block" : "hidden"}>
        <BloodMagicDashboard isActive={activeTab === "bloodmagic"} />
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 items-start ${
          activeTab === "bloodmagic" ? "hidden" : ""
        }`}
      >
        {/* Left Sticky Sidebar for Mods */}
        <aside className="md:col-span-1 md:sticky md:top-20 z-20 self-start space-y-2">
          {/* Button "Создать обмен" for warps table - smoothly expands / collapses */}
          <div
            className={`grid transition-all duration-300 ease-out overflow-hidden ${
              activeTab === "warps"
                ? "grid-rows-[1fr] opacity-100 mb-2 translate-y-0"
                : "grid-rows-[0fr] opacity-0 mb-0 -translate-y-1 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden min-h-0">
              <button
                type="button"
                onClick={handleOpenCustomTrade}
                tabIndex={activeTab === "warps" ? 0 : -1}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/90 hover:border-zinc-700 font-medium text-xs sm:text-sm shadow-xs transition-colors duration-150 active:scale-[0.98] group cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4 text-zinc-400 group-hover:text-emerald-400 transition-colors duration-150 shrink-0" />
                <span className="font-semibold text-zinc-300 group-hover:text-white transition-colors duration-150">
                  Создать обмен
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-zinc-400 px-1">
            <span>Моды и разделы</span>
            {selectedMod !== "all" && (
              <button
                onClick={() => setSelectedMod("all")}
                className="text-zinc-500 hover:text-zinc-300 transition-all duration-150 active:scale-90 animate-in fade-in zoom-in-95 duration-150"
              >
                Сбросить
              </button>
            )}
          </div>

          {/* Desktop Fixed Vertical List */}
          <div
            ref={modsContainerRef}
            className={`hidden md:flex flex-col bg-zinc-950 border border-zinc-800/80 rounded-xl shadow-sm relative no-scrollbar ${
              isOverflowing ? "overflow-y-auto" : "overflow-hidden"
            } ${enableHeightTransition ? "transition-[height] duration-300 ease-out" : ""}`}
            style={{
              height: containerHeight !== undefined ? `${containerHeight}px` : undefined,
              maxHeight: "calc(100vh - 6.5rem)",
            }}
          >
            <div
              ref={modsContentRef}
              className="p-1.5 flex flex-col space-y-0.5 relative w-full"
            >
              {/* Sliding vertical background pill indicator */}
              <div
                className="absolute left-1.5 right-1.5 bg-zinc-800/90 border border-zinc-700/60 rounded-lg shadow-sm transition-all duration-200 ease-out pointer-events-none"
                style={{
                  top: `${modIndicatorStyle.top}px`,
                  height: `${modIndicatorStyle.height}px`,
                  opacity: modIndicatorStyle.opacity,
                }}
              >
                {/* Subtle emerald left edge indicator */}
                <div className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-emerald-400" />
              </div>

              <div key={activeTab} className="flex flex-col space-y-0.5 animate-content-fade">
                <button
                  ref={(el) => {
                    if (el) modButtonsRef.current.set("all", el);
                    else modButtonsRef.current.delete("all");
                  }}
                  onClick={() => setSelectedMod("all")}
                  className={`relative z-10 w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors duration-150 active:scale-[0.99] ${
                    selectedMod === "all"
                      ? "text-zinc-100 font-semibold"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40"
                  }`}
                >
                  <span>Все моды</span>
                  <span
                    className={`text-[11px] font-mono transition-colors duration-150 ${
                      selectedMod === "all" ? "text-emerald-400/90 font-medium" : "text-zinc-500"
                    }`}
                  >
                    {mods.reduce((acc, m) => acc + m.count, 0)}
                  </span>
                </button>

                {mods.map((m) => {
                  const isSelected = selectedMod.toLowerCase() === m.name.toLowerCase();
                  return (
                    <button
                      key={m.name}
                      ref={(el) => {
                        const key = m.name.toLowerCase();
                        if (el) modButtonsRef.current.set(key, el);
                        else modButtonsRef.current.delete(key);
                      }}
                      onClick={() => setSelectedMod(m.name)}
                      className={`relative z-10 w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors duration-150 active:scale-[0.99] ${
                        isSelected
                          ? "text-zinc-100 font-semibold"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40"
                      }`}
                    >
                      <span className="truncate pr-2">{m.name}</span>
                      <span
                        className={`text-[11px] font-mono flex-shrink-0 transition-colors duration-150 ${
                          isSelected ? "text-emerald-400/90 font-medium" : "text-zinc-500"
                        }`}
                      >
                        {m.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Select */}
          <div className="md:hidden relative">
            <select
              value={selectedMod}
              onChange={(e) => setSelectedMod(e.target.value)}
              className="w-full appearance-none py-2.5 pl-3 pr-9 bg-zinc-900 border border-zinc-800 rounded-lg text-xs sm:text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 transition-colors"
            >
              <option value="all">Все моды ({mods.reduce((acc, m) => acc + m.count, 0)})</option>
              {mods.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} ({m.count})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          </div>
        </aside>

        {/* Right Content Area: Table */}
        <div
          key={`${activeTab}-${selectedMod}`}
          className="md:col-span-3 lg:col-span-4 space-y-3 sm:space-y-4 animate-content-fade"
        >

          {/* DESKTOP TABLE VIEW */}
          <div className="hidden md:block border border-zinc-800/80 rounded-xl overflow-hidden bg-zinc-950/60 shadow-sm transition-all">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse table-fixed text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400 font-medium text-xs">
                    <th className={`${isCompact ? "py-1.5 px-3" : "py-2.5 px-4"} w-72`}>Предмет</th>
                    <th className={`${isCompact ? "py-1.5 px-3" : "py-2.5 px-4"} w-44`}>Мод</th>
                    <th className={`${isCompact ? "py-1.5 px-3" : "py-2.5 px-4"}`}>Рецепт / Обмен</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {loadingInitial ? (
                    <TableSkeletonRows count={8} isCompact={isCompact} />
                  ) : (
                    items.map((item) => (
                      <VirtualTableRow
                        key={item.id}
                        item={item}
                        onSelect={handleOpenTradeModal}
                        isCompact={isCompact}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE CARDS VIEW */}
          <div className={`md:hidden ${isCompact ? "space-y-1.5" : "space-y-2"}`}>
            {loadingInitial ? (
              <MobileCardsSkeleton count={6} isCompact={isCompact} />
            ) : (
              items.map((item) => (
                <VirtualMobileCard
                  key={item.id}
                  item={item}
                  onSelect={handleOpenTradeModal}
                  isCompact={isCompact}
                />
              ))
            )}
          </div>

          {/* Empty state */}
          {!loadingInitial && items.length === 0 && (
            <div className="py-12 text-center text-zinc-500 text-sm border border-zinc-800/80 rounded-xl bg-zinc-950/40 animate-slide-up-fade">
              Ничего не найдено
            </div>
          )}

          {/* Infinite Scroll Anchor */}
          <div ref={observerTargetRef} className="py-4 text-center">
            {loadingMore && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 animate-slide-up-fade shadow-sm">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />
                <span>Загрузка следующих предметов...</span>
              </div>
            )}
            {!hasMore && items.length > 0 && !loadingInitial && (
              <div className="text-xs text-zinc-600">
                Показаны все предметы ({total})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Scroll To Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-2.5 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 shadow-xl backdrop-blur-md transition-all duration-200 hover:scale-110 active:scale-95 animate-pop-in"
          title="Наверх"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Portaled elements: Modals & Screen Edge Shimmer */}
      {mounted &&
        createPortal(
          <>
            <TradeModal
              item={selectedItem}
              onClose={() => setSelectedItem(null)}
            />
            <SearchModal
              onSelectItem={handleOpenTradeModal}
            />
            <CustomTradeModal
              isOpen={isCustomTradeOpen}
              onClose={() => setIsCustomTradeOpen(false)}
            />

            {/* Google Lens / Gemini Fullscreen Inward Gradient Shimmer */}
            {lensShimmerKey && (
              <div
                key={lensShimmerKey}
                className="lens-screen-shimmer"
                onAnimationEnd={() => setLensShimmerKey(null)}
              >
                {/* Wide soft diffused glow */}
                <div className="lens-spinner filter blur-2xl opacity-75" />
                {/* Luminous glow near the bezel */}
                <div className="lens-spinner filter blur-md opacity-90" />
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
}

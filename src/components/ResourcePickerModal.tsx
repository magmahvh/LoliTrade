"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { PriceItem } from "@/types/price";
import { ReachableTarget } from "@/lib/trade-graph";
import { ItemImage } from "./ItemImage";
import { BaseModal } from "./BaseModal";
import { matchItemName } from "@/lib/search";
import { Search, X, Loader2, Sparkles, Check } from "lucide-react";

interface ResourcePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentItem: PriceItem;
  targets: ReachableTarget[];
  loadingTargets: boolean;
  selectedTarget: ReachableTarget | null;
  onSelectTarget: (target: ReachableTarget) => void;
}

export function ResourcePickerModal({
  isOpen,
  onClose,
  currentItem,
  targets,
  loadingTargets,
  selectedTarget,
  onSelectTarget,
}: ResourcePickerModalProps) {
  const [query, setQuery] = useState<string>("");
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Filter targets by search
  const filteredTargets = useMemo(() => {
    if (!query.trim()) return targets;

    const scored = targets
      .map((t) => ({
        target: t,
        score: matchItemName(t.name, null, query),
      }))
      .filter((entry) => entry.score > 0);

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.target.distance !== b.target.distance) return a.target.distance - b.target.distance;
      return a.target.name.localeCompare(b.target.name, "ru");
    });

    return scored.map((s) => s.target);
  }, [targets, query]);

  // Reset selectedIndex on list change
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredTargets]);

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedIndex]);

  // Global keydown listener for arrow navigation & Enter when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (filteredTargets.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredTargets.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredTargets.length) % filteredTargets.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filteredTargets[selectedIndex];
        if (chosen) {
          onSelectTarget(chosen);
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [isOpen, filteredTargets, selectedIndex, onSelectTarget, onClose]);

  // Direct targets (distance === 1)
  const directTargets = useMemo(() => {
    return targets.filter((t) => t.distance === 1).slice(0, 6);
  }, [targets]);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      zIndex={60}
      maxWidth="max-w-lg"
    >
      <div className="flex flex-col max-h-[85vh] bg-white dark:bg-zinc-950">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-white dark:bg-zinc-950">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-zinc-100">
              Выбрать ресурс
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-500">
              Обмен из {currentItem.name} ({targets.length} вариантов)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800/80 bg-slate-50 dark:bg-zinc-950/60">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-slate-400 dark:text-zinc-500 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию предмета..."
              className="w-full pl-9 pr-9 py-2.5 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 rounded-xl text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2.5 p-1 rounded text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick chips */}
          {!query && directTargets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                Прямой обмен:
              </span>
              {directTargets.map((dt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onSelectTarget(dt);
                    onClose();
                  }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] text-slate-700 dark:text-zinc-300 transition-colors"
                >
                  <ItemImage
                    icon={dt.icon}
                    imageUrl={dt.imageUrl}
                    itemKey={dt.key}
                    name={dt.name}
                    size={14}
                    className="rounded shrink-0"
                  />
                  <span className="truncate max-w-[120px]">{dt.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Items List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-1 bg-white dark:bg-zinc-950">
          {loadingTargets ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-zinc-500">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-500 dark:text-emerald-400" />
              <span>Загрузка списка ресурсов...</span>
            </div>
          ) : filteredTargets.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-zinc-500">
              Предметы не найдены
            </div>
          ) : (
            filteredTargets.map((target, idx) => {
              const isSelected = selectedTarget?.name === target.name;
              const isFocused = idx === selectedIndex;
              return (
                <div
                  key={`${target.name}-${target.id ?? idx}`}
                  onClick={() => {
                    onSelectTarget(target);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-colors duration-150 border ${
                    isFocused
                      ? "bg-emerald-50 dark:bg-zinc-800/95 border-emerald-500/60 translate-x-1"
                      : isSelected
                      ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300"
                      : "hover:bg-slate-50 dark:hover:bg-zinc-900/70 border-transparent text-slate-700 dark:text-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ItemImage
                      icon={target.icon}
                      imageUrl={target.imageUrl}
                      itemKey={target.key}
                      name={target.name}
                      size={32}
                      className={`bg-slate-100 dark:bg-zinc-900 rounded-lg flex-shrink-0 transition-colors ${
                        isFocused ? "border border-emerald-500/40" : "border border-slate-200 dark:border-zinc-800"
                      }`}
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-xs sm:text-sm font-medium truncate transition-colors ${
                          isFocused
                            ? "text-emerald-700 dark:text-emerald-300 font-semibold"
                            : isSelected
                            ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                            : "text-slate-800 dark:text-zinc-200"
                        }`}
                      >
                        {target.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-500 truncate">
                        {target.section}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-2 flex-shrink-0">
                    {isFocused && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/30 px-1.5 py-0.5 rounded">
                        Enter ↵
                      </span>
                    )}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono transition-colors ${
                        target.distance === 1
                          ? "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/20"
                          : isFocused
                          ? "bg-slate-200 dark:bg-zinc-700/80 text-slate-800 dark:text-zinc-200"
                          : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                      }`}
                    >
                      {target.distance === 1 ? "Прямой обмен" : `${target.distance} шага`}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer with counts & keyboard hints */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-zinc-800/90 bg-slate-50 dark:bg-zinc-950/70 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-500 select-none">
          <span>Найдено вариантов: <span className="font-mono text-slate-700 dark:text-zinc-300 font-medium">{filteredTargets.length}</span></span>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-500">
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">↓</kbd>
              <span>навигация</span>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700/80 font-mono text-[10px] text-slate-700 dark:text-zinc-300">Enter</kbd>
              <span>выбрать</span>
            </span>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}

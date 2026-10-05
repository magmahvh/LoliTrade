"use client";

import React from "react";
import { Heart, Search, X } from "lucide-react";
import { useSearch } from "@/context/SearchContext";
import { LoliTradeLogo } from "./LoliTradeLogo";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const { openSearchModal } = useSearch();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6">
        {/* Left: Logo & Server Name */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
          <a href="/" className="flex items-center group py-0.5" aria-label="LoliTrade">
            <LoliTradeLogo className="h-4 sm:h-[18px] w-auto text-slate-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-white transition-all group-hover:scale-[1.02]" />
          </a>
          <span className="text-slate-300 dark:text-zinc-600 hidden sm:inline">/</span>
          <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium hidden sm:inline">TechnoMagic RPG</span>
        </div>

        {/* Center: Global Search trigger that opens global SearchModal */}
        <div className="flex-1 max-w-lg mx-auto min-w-0">
          <button
            type="button"
            onClick={openSearchModal}
            className="relative flex items-center w-full group cursor-pointer text-left pl-8 sm:pl-9 pr-2.5 sm:pr-24 py-1.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-900/90 dark:hover:bg-zinc-900 border border-slate-300/80 hover:border-slate-400 dark:border-zinc-800 dark:hover:border-zinc-700 active:border-slate-400 dark:active:border-zinc-700 rounded-lg text-xs sm:text-sm text-slate-600 dark:text-zinc-400 focus:outline-none focus:ring-0 focus-visible:outline-none transition-colors duration-150 shadow-xs select-none"
          >
            <Search className="absolute left-2.5 sm:left-3 w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:text-slate-600 dark:group-hover:text-zinc-300 transition-colors pointer-events-none" />
            <span className="truncate text-slate-500 dark:text-zinc-500 group-hover:text-slate-700 dark:group-hover:text-zinc-400 transition-colors">
              <span className="hidden sm:inline">Глобальный поиск предметов...</span>
              <span className="sm:hidden">Поиск</span>
            </span>
            <div className="hidden sm:flex absolute right-2.5 items-center gap-1.5 pointer-events-none select-none">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-zinc-400 bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700/80 rounded shadow-2xs">
                Ctrl F
              </kbd>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-zinc-400 bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700/80 rounded shadow-2xs">
                /
              </kbd>
            </div>
          </button>
        </div>

        {/* Right: Made with love credit & Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-3.5 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
            <span className="hidden md:inline">Сделано с</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse inline-block" />
            <a
              href="https://loliland.ru/ru/profile/0184b815-6f7d-75d5-8adc-518d953e1e84"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 dark:text-zinc-300 hover:text-rose-500 dark:hover:text-rose-400 font-medium underline underline-offset-2 decoration-slate-300 dark:decoration-zinc-700 hover:decoration-rose-500 dark:hover:decoration-rose-400 transition-colors"
            >
              magmabtw
            </a>
          </div>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

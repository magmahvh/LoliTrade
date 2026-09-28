"use client";

import React from "react";
import { Heart, Search, X } from "lucide-react";
import { useSearch } from "@/context/SearchContext";
import { LoliTradeLogo } from "./LoliTradeLogo";

export function Navbar() {
  const { openSearchModal } = useSearch();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Logo & Server Name */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <a href="/" className="flex items-center group py-0.5" aria-label="LoliTrade">
            <LoliTradeLogo className="h-4 sm:h-[18px] w-auto text-zinc-100 group-hover:text-white transition-all group-hover:scale-[1.02]" />
          </a>
          <span className="text-zinc-600 hidden sm:inline">/</span>
          <span className="text-xs text-zinc-400 font-medium hidden sm:inline">TechnoMagic RPG</span>
        </div>

        {/* Center: Global Search trigger that opens global SearchModal */}
        <div className="flex-1 max-w-lg mx-auto">
          <div
            onClick={openSearchModal}
            className="relative flex items-center w-full group cursor-pointer"
          >
            <Search className="absolute left-3.5 w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors pointer-events-none" />
            <input
              readOnly
              type="text"
              placeholder="Глобальный поиск предметов..."
              className="w-full pl-9 pr-24 py-1.5 bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg text-xs sm:text-sm text-zinc-300 placeholder-zinc-500 focus:outline-none transition-all duration-200 shadow-xs cursor-pointer select-none"
            />
            <div className="absolute right-2.5 flex items-center gap-1.5 pointer-events-none select-none">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium text-zinc-400 bg-zinc-800 border border-zinc-700/80 rounded shadow-2xs">
                Ctrl F
              </kbd>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-medium text-zinc-500 bg-zinc-850 border border-zinc-800 rounded shadow-2xs">
                /
              </kbd>
            </div>
          </div>
        </div>

        {/* Right: Made with love credit */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 flex-shrink-0">
          <span className="hidden md:inline">Сделано с</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse inline-block" />
          <a
            href="https://loliland.ru/ru/profile/0184b815-6f7d-75d5-8adc-518d953e1e84"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 hover:text-rose-400 font-medium underline underline-offset-2 decoration-zinc-700 hover:decoration-rose-400 transition-colors"
          >
            magmabtw
          </a>
        </div>
      </div>
    </header>
  );
}

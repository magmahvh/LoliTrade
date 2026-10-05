"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from "react";

export interface BloodMagicNavTarget {
  subtab: "altar" | "rituals";
  tier?: number;
  ritualKey?: string;
}

interface SearchContextType {
  search: string;
  setSearch: (val: string) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
  bloodMagicTarget: BloodMagicNavTarget | null;
  setBloodMagicTarget: (target: BloodMagicNavTarget | null) => void;
  isSearchModalOpen: boolean;
  openSearchModal: () => void;
  closeSearchModal: () => void;
  selectedItemForModal: any | null;
  setSelectedItemForModal: (item: any | null) => void;
  isAltPressed: boolean;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [search, setSearch] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("warps");
  const [bloodMagicTarget, setBloodMagicTarget] = useState<BloodMagicNavTarget | null>(null);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [selectedItemForModal, setSelectedItemForModal] = useState<any | null>(null);
  const [isAltPressed, setIsAltPressed] = useState<boolean>(false);

  const openSearchModal = () => setIsSearchModalOpen(true);
  const closeSearchModal = () => setIsSearchModalOpen(false);

  // Track global Alt key state
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt") {
        setIsAltPressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") {
        setIsAltPressed(false);
      }
    };
    const handleBlur = () => {
      setIsAltPressed(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        (activeEl as HTMLElement)?.isContentEditable;

      // 1. Trigger on Ctrl+F / Cmd+F across all layouts (Russian 'а', English 'f', or code 'KeyF')
      const isF =
        e.code === "KeyF" ||
        e.key.toLowerCase() === "f" ||
        e.key.toLowerCase() === "а";

      if ((e.ctrlKey || e.metaKey) && isF) {
        e.preventDefault();
        setIsSearchModalOpen(true);
        return;
      }

      // 2. Trigger on "/" (or Russian layout equivalent: '.' / 'Slash') if not typing in input
      const isSlash =
        e.code === "Slash" ||
        e.key === "/" ||
        e.key === ".";

      if (isSlash && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsSearchModalOpen(true);
        return;
      }

      // 3. Escape closes search popup
      if (e.key === "Escape" && isSearchModalOpen) {
        e.preventDefault();
        setIsSearchModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchModalOpen]);

  return (
    <SearchContext.Provider
      value={{
        search,
        setSearch,
        activeTab,
        setActiveTab,
        bloodMagicTarget,
        setBloodMagicTarget,
        isSearchModalOpen,
        openSearchModal,
        closeSearchModal,
        selectedItemForModal,
        setSelectedItemForModal,
        isAltPressed,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error("useSearch must be used within a SearchProvider");
  }
  return ctx;
}

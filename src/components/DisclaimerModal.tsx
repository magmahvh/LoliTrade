"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { BaseModal } from "./BaseModal";

export function DisclaimerModal() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(3);

  useEffect(() => {
    // Check cookie or localStorage
    const hasCookie = document.cookie
      .split("; ")
      .some((row) => row.startsWith("disclaimer_accepted="));
    const hasLocal = typeof window !== "undefined" && localStorage.getItem("disclaimer_accepted") === "true";

    if (!hasCookie && !hasLocal) {
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, secondsLeft]);

  const handleAccept = () => {
    if (secondsLeft > 0) return;

    // Set cookie for 1 year
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = `disclaimer_accepted=true; path=/; max-age=${maxAge}; SameSite=Lax`;
    try {
      localStorage.setItem("disclaimer_accepted", "true");
    } catch {
      // ignore storage errors
    }

    setIsOpen(false);
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => {}}
      closeOnBackdropClick={false}
      closeOnEscape={false}
      maxWidth="max-w-md"
    >
      <div className="p-6 space-y-5 text-zinc-200">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
            <AlertCircle className="w-5 h-5 text-zinc-300" />
          </div>
          <h3 className="text-base font-semibold text-zinc-100">
            Отказ от ответственности
          </h3>
        </div>

        <div className="space-y-3 text-sm text-zinc-300 leading-relaxed border-y border-zinc-800/80 py-4">
          <p>
            Сервис старается, но не гарантирует актуальность данных, проверяйте полученную информацию
          </p>
          <p className="text-zinc-400 text-xs">
            Все данные взяты из открытых источников, доступые всем
          </p>
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            onClick={handleAccept}
            disabled={secondsLeft > 0}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              secondsLeft > 0
                ? "bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed select-none"
                : "bg-zinc-100 hover:bg-white text-zinc-950 font-semibold cursor-pointer shadow-sm"
            }`}
          >
            {secondsLeft > 0
              ? `Я понял, использовать (${secondsLeft})`
              : "Я понял, использовать"}
          </button>
        </div>
      </div>
    </BaseModal>
  );
}

"use client";

import React, { useEffect, useState, useRef } from "react";
import { flushSync } from "react-dom";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem("loli_trade_theme");
      if (savedTheme === "light") {
        setTheme("light");
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
      } else {
        setTheme("dark");
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      }
    } catch {}
  }, []);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isTransitioningRef.current) return;

    const nextTheme = theme === "dark" ? "light" : "dark";

    const updateDOM = () => {
      setTheme(nextTheme);
      try {
        localStorage.setItem("loli_trade_theme", nextTheme);
      } catch {}

      if (nextTheme === "light") {
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      }
    };

    // Check if View Transitions API is available
    const isViewTransition =
      typeof document !== "undefined" &&
      // @ts-ignore
      Boolean(document.startViewTransition) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!isViewTransition) {
      updateDOM();
      return;
    }

    isTransitioningRef.current = true;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Disable all element transitions during theme change snapshot so 500+ nodes
    // don't trigger simultaneous layout recalculations and color transitions
    const style = document.createElement("style");
    style.appendChild(
      document.createTextNode(
        `*, *::before, *::after {
          -webkit-transition: none !important;
          -moz-transition: none !important;
          -o-transition: none !important;
          -ms-transition: none !important;
          transition: none !important;
        }`
      )
    );
    document.head.appendChild(style);

    try {
      // @ts-ignore
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          updateDOM();
        });
      });

      transition.ready.then(() => {
        const animation = document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 320,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );

        animation.onfinish = () => {
          isTransitioningRef.current = false;
        };
      }).catch(() => {
        isTransitioningRef.current = false;
      });

      transition.finished.finally(() => {
        // Re-enable transitions after the view transition snapshot has settled
        requestAnimationFrame(() => {
          try {
            if (style.parentNode) {
              style.parentNode.removeChild(style);
            }
          } catch {}
          isTransitioningRef.current = false;
        });
      });
    } catch {
      try {
        if (style.parentNode) {
          style.parentNode.removeChild(style);
        }
      } catch {}
      isTransitioningRef.current = false;
      updateDOM();
    }
  };

  if (!mounted) {
    return (
      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
    );
  }

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative flex items-center justify-center w-8 h-8 rounded-lg border transition-colors duration-150 group cursor-pointer select-none active:scale-95 ${
        isLight
          ? "bg-slate-100 border-slate-300 text-amber-600 hover:bg-slate-200 hover:border-slate-400"
          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800"
      }`}
      title={isLight ? "Включить темную тему" : "Включить светлую тему"}
      aria-label="Сменить тему оформления"
    >
      {/* Sun Icon */}
      <Sun
        className={`w-4 h-4 text-amber-500 transition-all duration-300 ease-out absolute ${
          isLight
            ? "rotate-0 scale-100 opacity-100"
            : "rotate-90 scale-0 opacity-0"
        }`}
      />

      {/* Moon Icon */}
      <Moon
        className={`w-4 h-4 text-indigo-400 transition-all duration-300 ease-out absolute ${
          isLight
            ? "-rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100 group-hover:text-indigo-300 group-hover:rotate-[-12deg]"
        }`}
      />
    </button>
  );
}

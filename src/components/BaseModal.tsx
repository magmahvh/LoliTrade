"use client";

import React, { useEffect, useState, useRef, useId } from "react";
import { createPortal } from "react-dom";

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  maxWidth?: string; // e.g., "max-w-xl", "max-w-lg", "max-w-2xl"
  align?: "center" | "top";
  zIndex?: number; // default: 50, higher (e.g. 60) for nested pickers
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  backdropClassName?: string;
}

// Global modal stack for tracking active modals and managing Escape key & scroll lock
type ModalEntry = {
  id: string;
  zIndex: number;
  closeOnEscape: boolean;
  onClose: () => void;
};

const activeModals: ModalEntry[] = [];

function registerModal(entry: ModalEntry) {
  const existingIdx = activeModals.findIndex((m) => m.id === entry.id);
  if (existingIdx >= 0) {
    activeModals[existingIdx] = entry;
  } else {
    activeModals.push(entry);
  }
  updateBodyScrollLock();
}

function unregisterModal(id: string) {
  const idx = activeModals.findIndex((m) => m.id === id);
  if (idx >= 0) {
    activeModals.splice(idx, 1);
  }
  updateBodyScrollLock();
}

function updateBodyScrollLock() {
  if (typeof document === "undefined") return;
  if (activeModals.length > 0) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }
}

// Global keydown listener for Escape
if (typeof window !== "undefined") {
  window.addEventListener(
    "keydown",
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModals.length > 0) {
        // Find modal with highest zIndex
        let topModal: ModalEntry | null = null;
        for (const m of activeModals) {
          if (!topModal || m.zIndex >= topModal.zIndex) {
            topModal = m;
          }
        }
        if (topModal && topModal.closeOnEscape) {
          e.preventDefault();
          e.stopPropagation();
          topModal.onClose();
        }
      }
    },
    true
  );
}

export function BaseModal({
  isOpen,
  onClose,
  children,
  className = "",
  maxWidth = "max-w-xl",
  align = "center",
  zIndex = 50,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  backdropClassName = "",
}: BaseModalProps) {
  const [mounted, setMounted] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const modalId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle open / close animation lifecycle
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setIsAnimatingOut(false);
      registerModal({
        id: modalId,
        zIndex,
        closeOnEscape,
        onClose: () => onCloseRef.current(),
      });
    } else if (rendered && !isAnimatingOut) {
      setIsAnimatingOut(true);
      unregisterModal(modalId);
    }
  }, [isOpen, modalId, zIndex, closeOnEscape, rendered, isAnimatingOut]);

  // Complete exit animation after 200ms
  useEffect(() => {
    if (!isAnimatingOut) return;
    const timer = setTimeout(() => {
      setRendered(false);
      setIsAnimatingOut(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [isAnimatingOut]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      unregisterModal(modalId);
    };
  }, [modalId]);

  if (!mounted || !rendered) return null;

  const alignClasses =
    align === "top"
      ? "flex items-start justify-center pt-16 sm:pt-24 p-4"
      : "flex items-center justify-center p-3 sm:p-4";

  return createPortal(
    <div
      className={`fixed inset-0 w-screen h-screen bg-slate-900/35 dark:bg-black/80 backdrop-blur-xs ${alignClasses} ${
        isAnimatingOut ? "animate-backdrop-out" : "animate-backdrop-in"
      } ${backdropClassName}`}
      style={{ zIndex }}
      onClick={(e) => {
        if (e.target === e.currentTarget && closeOnBackdropClick && !isAnimatingOut) {
          e.stopPropagation();
          onClose();
        }
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
    >
      <div
        className={`relative w-full ${maxWidth} bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800/90 rounded-2xl shadow-2xl overflow-hidden text-slate-800 dark:text-zinc-200 ${
          isAnimatingOut ? "animate-modal-out" : "animate-modal-in"
        } ${className}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

"use client";

import React, { useState } from "react";
import { BaseModal } from "@/components/BaseModal";
import type { Ritual } from "@/types/bloodmagic";
import type { RitualGuideDetail } from "@/data/bloodmagic/ritualGuides.data";
import { formatLP } from "@/lib/bloodmagic/lp";
import { X } from "lucide-react";

interface RitualDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  ritual: Ritual;
  guide?: RitualGuideDetail | null;
}

export function RitualDetailsModal({
  isOpen,
  onClose,
  ritual,
  guide,
}: RitualDetailsModalProps) {
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  if (!ritual) return null;

  const crystalDisplay =
    guide?.crystal ||
    (ritual.crystalLevel === 1
      ? "Слабый Кристалл Активации"
      : "Пробуждённый Кристалл Активации");

  const activationDisplay =
    guide?.activationCost || `${formatLP(ritual.activation_LP)} LP`;
  const upkeepDisplay =
    guide?.upkeep ||
    (ritual.upkeep_LP_per_tick > 0
      ? `${formatLP(ritual.upkeep_LP_per_tick)} LP/т`
      : null);

  const visibleImages = (guide?.images || []).filter((_, idx) => !imageErrors[idx]);

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-2xl"
      className="border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
    >
      <div className="relative max-h-[85vh] overflow-y-auto p-6 sm:p-8 text-slate-700 dark:text-zinc-300">
        {/* Single Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Article Header */}
        <header className="pr-8 pb-4 border-b border-slate-200 dark:border-zinc-800/80">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {ritual.name_en}
          </h2>

          {ritual.purpose_ru && (
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 leading-normal">
              {ritual.purpose_ru}
            </p>
          )}

          {/* Metadata line */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-zinc-500 font-mono mt-3">
            <span className="font-sans font-medium text-rose-600 dark:text-rose-400">
              {crystalDisplay}
            </span>
            <span>•</span>
            <span>Активация: {activationDisplay}</span>
            {upkeepDisplay && (
              <>
                <span>•</span>
                <span>Расход: {upkeepDisplay}</span>
              </>
            )}
            <span>•</span>
            <span>{ritual.runeCount} рун</span>
          </div>
        </header>

        {/* Article Body */}
        <article className="pt-5 space-y-4 text-sm sm:text-[15px] leading-relaxed">
          {/* Note / Warning if present */}
          {guide?.note && (
            <blockquote className="border-l-2 border-amber-500/70 dark:border-amber-400/60 pl-3.5 py-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 italic">
              {guide.note}
            </blockquote>
          )}

          {/* Main Description with correctly parsed blocks */}
          {guide?.description && (
            <div>{renderArticleContent(guide.description)}</div>
          )}

          {/* Additional Items if present */}
          {guide?.additionalItems && guide.additionalItems.length > 0 && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 pt-1">
              <strong className="text-slate-900 dark:text-zinc-200 font-semibold">
                Дополнительные элементы:
              </strong>{" "}
              {guide.additionalItems.join(", ")}
            </p>
          )}

          {/* Screenshots: neat 1-col or 2-col layout */}
          {visibleImages.length > 0 && (
            <div className="pt-2 pb-1">
              {visibleImages.length === 1 ? (
                <figure className="flex flex-col items-center my-3">
                  <div className="max-w-md w-full flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 p-2 shadow-2xs">
                    <img
                      src={visibleImages[0].url}
                      alt={visibleImages[0].caption || ritual.name_en}
                      loading="lazy"
                      onError={() => setImageErrors((prev) => ({ ...prev, [0]: true }))}
                      className="max-h-60 max-w-full object-contain rounded-lg"
                    />
                  </div>
                  {visibleImages[0].caption && (
                    <figcaption className="text-xs text-slate-500 dark:text-zinc-500 mt-1.5 text-center">
                      {visibleImages[0].caption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
                  {visibleImages.map((img, idx) => (
                    <figure key={idx} className="flex flex-col items-center">
                      <div className="w-full h-48 sm:h-52 flex items-center justify-center rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 p-2 shadow-2xs">
                        <img
                          src={img.url}
                          alt={img.caption || ritual.name_en}
                          loading="lazy"
                          onError={() => setImageErrors((prev) => ({ ...prev, [idx]: true }))}
                          className="max-h-full max-w-full object-contain rounded-lg"
                        />
                      </div>
                      {img.caption && (
                        <figcaption className="text-xs text-slate-500 dark:text-zinc-500 mt-1.5 text-center">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reagents if present */}
          {guide?.reagents && guide.reagents.length > 0 && (
            <div className="pt-4 mt-5 border-t border-slate-200/80 dark:border-zinc-800/80">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-zinc-400 mb-2.5">
                Алхимические реагенты
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                {guide.reagents.map((r, idx) => (
                  <li key={idx} className="flex items-baseline gap-2">
                    <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                      {r.name}:
                    </span>
                    <span className="text-slate-600 dark:text-zinc-400 leading-normal">
                      {r.effect}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>

        {/* Article Footer with attribution (no redundant close button) */}
        <footer className="pt-4 mt-6 border-t border-slate-200 dark:border-zinc-800/80 text-xs text-slate-500 dark:text-zinc-500">
          <span>
            Описание и скриншоты:{" "}
            <a
              href="https://technomagicrpg.gitbook.io/tmr-guides/blood-magic/ritualy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-rose-600 dark:text-rose-400 hover:underline"
            >
              TechnoMagicRPG Guides
            </a>
          </span>
        </footer>
      </div>
    </BaseModal>
  );
}

function cleanText(text: string): string {
  return text.replace(/&#x20;/g, " ").replace(/&amp;/g, "&");
}

type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

function parseArticleBlocks(text: string): ContentBlock[] {
  const cleaned = cleanText(text);
  const rawParagraphs = cleaned.split("\n\n");
  const blocks: ContentBlock[] = [];

  for (const rawPara of rawParagraphs) {
    const lines = rawPara.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    let currentList: string[] | null = null;

    for (const line of lines) {
      // Must be bullet: starts with "* " or "- " (explicit space required!)
      const bulletMatch = line.match(/^([*\-])\s+(.*)$/);
      if (bulletMatch) {
        if (!currentList) {
          currentList = [];
        }
        currentList.push(bulletMatch[2]);
      } else {
        if (currentList && currentList.length > 0) {
          blocks.push({ type: "list", items: currentList });
          currentList = null;
        }
        blocks.push({ type: "paragraph", text: line });
      }
    }

    if (currentList && currentList.length > 0) {
      blocks.push({ type: "list", items: currentList });
    }
  }

  return blocks;
}

function renderArticleContent(text: string) {
  const blocks = parseArticleBlocks(text);

  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => {
        if (block.type === "list") {
          return (
            <ul key={idx} className="list-disc list-outside pl-5 space-y-1.5 my-2">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="leading-relaxed">
                  {formatInline(item)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="leading-relaxed">
            {formatInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

function formatInline(text: string): React.ReactNode[] {
  const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      let url = linkMatch[2];
      if (url.startsWith("/tmr-guides")) {
        url = `https://technomagicrpg.gitbook.io${url.replace(/\.md$/, "")}`;
      }
      return (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-rose-600 dark:text-rose-400 underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

import { RITUALS } from "@/data/bloodmagic/rituals.data";
import { normalizeText, switchLayout } from "@/lib/search";

export interface BloodMagicSearchAltar {
  type: "altar";
  tier: number;
  title: string;
  name: string;
  subtitle: string;
  orbIcon: string;
  matchScore: number;
}

export interface BloodMagicSearchRitual {
  type: "ritual";
  key: string;
  title: string;
  name: string;
  name_en: string;
  purpose: string;
  crystalLevel: number;
  crystalIcon: string;
  activation_LP: number;
  upkeep_LP_per_tick: number;
  runeCount: number;
  matchScore: number;
}

export type BloodMagicSearchResult = BloodMagicSearchAltar | BloodMagicSearchRitual;

export const ALTAR_TIER_INFOS = [
  {
    tier: 1,
    title: "Кровавый алтарь 1 уровня",
    name: "Кровавый алтарь 1 уровня (Слабый)",
    subtitle: "Базовая структура • Вместимость 10 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/WeakBloodOrb.png",
    keywords: ["алтарь 1", "алтарь 1 уровня", "тир 1", "уровень 1", "слабый", "слабый алтарь", "weak", "tier 1", "altar 1"],
  },
  {
    tier: 2,
    title: "Кровавый алтарь 2 уровня",
    name: "Кровавый алтарь 2 уровня (Ученика)",
    subtitle: "24 руны • Вместимость 25 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/ApprenticeBloodOrb.png",
    keywords: ["алтарь 2", "алтарь 2 уровня", "тир 2", "уровень 2", "ученика", "алтарь ученика", "apprentice", "tier 2", "altar 2"],
  },
  {
    tier: 3,
    title: "Кровавый алтарь 3 уровня",
    name: "Кровавый алтарь 3 уровня (Мага)",
    subtitle: "20 рун, 4 пилона • Вместимость 150 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/MagicianBloodOrb.png",
    keywords: ["алтарь 3", "алтарь 3 уровня", "тир 3", "уровень 3", "мага", "алтарь мага", "magician", "tier 3", "altar 3"],
  },
  {
    tier: 4,
    title: "Кровавый алтарь 4 уровня",
    name: "Кровавый алтарь 4 уровня (Мастера)",
    subtitle: "28 рун, 4 колонны крови • Вместимость 1 000 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/MasterBloodOrb.png",
    keywords: ["алтарь 4", "алтарь 4 уровня", "тир 4", "уровень 4", "мастера", "алтарь мастера", "master", "tier 4", "altar 4"],
  },
  {
    tier: 5,
    title: "Кровавый алтарь 5 уровня",
    name: "Кровавый алтарь 5 уровня (Архимага)",
    subtitle: "52 руны, 4 маяка • Вместимость 10 000 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/ArchmageBloodOrb.png",
    keywords: ["алтарь 5", "алтарь 5 уровня", "тир 5", "уровень 5", "архимага", "алтарь архимага", "маяки", "archmage", "tier 5", "altar 5"],
  },
  {
    tier: 6,
    title: "Кровавый алтарь 6 уровня",
    name: "Кровавый алтарь 6 уровня (Трансцендентный)",
    subtitle: "76 рун, 4 кристальных пилона • Вместимость 30 000 000 LP",
    orbIcon: "/bloodmagic/items/alchemicalwizardry/TranscendentBloodOrb.png",
    keywords: ["алтарь 6", "алтарь 6 уровня", "тир 6", "уровень 6", "трансцендентный", "трансцендентный алтарь", "transcendent", "tier 6", "altar 6"],
  },
];

export function searchBloodMagic(rawQuery: string): BloodMagicSearchResult[] {
  if (!rawQuery || !rawQuery.trim()) return [];

  const qOrig = normalizeText(rawQuery);
  const qSwapped = normalizeText(switchLayout(rawQuery));
  const queries = Array.from(new Set([qOrig, qSwapped])).filter(Boolean);

  const results: BloodMagicSearchResult[] = [];

  // 1. Search Altars
  for (const altar of ALTAR_TIER_INFOS) {
    let score = 0;
    const nameNorm = normalizeText(altar.name);
    const titleNorm = normalizeText(altar.title);

    for (const q of queries) {
      if (nameNorm.includes(q) || titleNorm.includes(q)) {
        score = Math.max(score, 90);
      }
      for (const kw of altar.keywords) {
        if (kw === q) score = Math.max(score, 100);
        else if (kw.includes(q)) score = Math.max(score, 85);
        else if (q.includes(kw)) score = Math.max(score, 80);
      }
      // Direct tier number match if user typed e.g. "алтарь 3" or "3 алтарь" or "тир 3"
      if ((q.includes("алтар") || q.includes("тир") || q.includes("уровен")) && q.includes(String(altar.tier))) {
        score = Math.max(score, 98);
      } else if (q === String(altar.tier) && (rawQuery.includes("алтар") || rawQuery.includes("altar"))) {
        score = Math.max(score, 95);
      }
    }

    if (score > 0) {
      results.push({
        type: "altar",
        tier: altar.tier,
        title: altar.title,
        name: altar.name,
        subtitle: altar.subtitle,
        orbIcon: altar.orbIcon,
        matchScore: score,
      });
    }
  }

  // 2. Search Rituals
  for (const ritual of RITUALS) {
    let score = 0;
    const nameRu = normalizeText(ritual.name_ru);
    const nameEn = normalizeText(ritual.name_en);
    const purpose = normalizeText(ritual.purpose_ru);

    for (const q of queries) {
      if (nameRu === q || nameEn === q) {
        score = Math.max(score, 100);
      } else if (nameRu.startsWith(q) || nameEn.startsWith(q)) {
        score = Math.max(score, 90);
      } else if (nameRu.includes(q) || nameEn.includes(q)) {
        score = Math.max(score, 80);
      } else if (purpose.includes(q)) {
        score = Math.max(score, 60);
      } else if (q === "ритуал" || q === "ритуалы" || q === "ritual" || q === "rituals") {
        score = Math.max(score, 50);
      }
    }

    if (score > 0) {
      results.push({
        type: "ritual",
        key: ritual.key,
        title: ritual.name_en,
        name: ritual.name_en,
        name_en: ritual.name_en,
        purpose: ritual.purpose_ru,
        crystalLevel: ritual.crystalLevel,
        crystalIcon:
          ritual.crystalLevel === 1
            ? "/bloodmagic/items/alchemicalwizardry/activationCrystalWeak.png"
            : "/bloodmagic/items/alchemicalwizardry/activationCrystalAwakened.png",
        activation_LP: ritual.activation_LP,
        upkeep_LP_per_tick: ritual.upkeep_LP_per_tick,
        runeCount: ritual.runeCount,
        matchScore: score,
      });
    }
  }

  // Sort by match score descending
  results.sort((a, b) => b.matchScore - a.matchScore);
  return results;
}

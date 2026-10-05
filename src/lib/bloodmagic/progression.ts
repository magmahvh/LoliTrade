import { ALTAR_TIERS } from '@/data/bloodmagic/altar.data';
import { ORBS } from '@/data/bloodmagic/orbs.data';
import { RECIPES } from '@/data/bloodmagic/recipes.data';
import type { AltarBlock, BloodOrb, Recipe } from '@/types/bloodmagic';

export interface StructuralItem {
  ref: string;
  name_ru: string;
  count: number;
  texture?: string | null;
}

export interface BuildList {
  bloodRunes: number;
  upgradeSlots: number;
  glowstone: number;
  beacons: number;
  structural: StructuralItem[];
}

const EMPTY_BUILD_LIST: BuildList = {
  bloodRunes: 0,
  upgradeSlots: 0,
  glowstone: 0,
  beacons: 0,
  structural: [],
};

function getStructuralTexture(ref: string, name_ru: string): string | null {
  if (name_ru === 'Маяк') return '/bloodmagic/vanilla/blocks/beacon.png';
  if (ref === 'blockCrystal' || name_ru === 'Кристальное скопление') return '/bloodmagic/blocks/alchemicalwizardry/ShardCluster.png';
  if (ref === 'largeBloodStoneBrick' || name_ru === 'Большой кровавый кирпич') return '/bloodmagic/blocks/alchemicalwizardry/LargeBloodStoneBrick.png';
  if (name_ru === 'Булыжник') return '/bloodmagic/vanilla/blocks/cobblestone.png';
  return null;
}

function groupStructural(blocks: readonly AltarBlock[]): StructuralItem[] {
  const counts = new Map<string, { name_ru: string; count: number; texture?: string | null }>();
  for (const b of blocks) {
    if (b.isBloodRune || b.isPlacement) continue;
    if (b.name_ru === 'Маяк') continue; // counted separately
    const key = b.ref || b.name_ru;
    const entry = counts.get(key) ?? {
      name_ru: b.name_ru,
      count: 0,
      texture: getStructuralTexture(b.ref, b.name_ru),
    };
    entry.count += 1;
    counts.set(key, entry);
  }
  return Array.from(counts.entries()).map(([ref, item]) => ({
    ref,
    name_ru: item.name_ru,
    count: item.count,
    texture: item.texture,
  }));
}

function aggregateComponents(blocks: readonly AltarBlock[]): BuildList {
  let bloodRunes = 0;
  let upgradeSlots = 0;
  let glowstone = 0;
  let beacons = 0;

  for (const b of blocks) {
    if (b.name_ru === 'Маяк') {
      beacons += 1;
    } else if (b.isPlacement || b.name_ru === 'Светящийся камень') {
      glowstone += 1;
    } else if (b.isBloodRune) {
      bloodRunes += 1;
      if (b.isUpgradeSlot) upgradeSlots += 1;
    }
  }

  return {
    bloodRunes,
    upgradeSlots,
    glowstone,
    beacons,
    structural: groupStructural(blocks),
  };
}

function subtractBuildList(cur: BuildList, prev: BuildList): BuildList {
  const structural: StructuralItem[] = [];
  const allRefs = new Set([
    ...cur.structural.map((s) => s.ref),
    ...prev.structural.map((s) => s.ref),
  ]);

  Array.from(allRefs).forEach((ref) => {
    const curEntry = cur.structural.find((s) => s.ref === ref);
    const prevEntry = prev.structural.find((s) => s.ref === ref);
    const count = (curEntry?.count ?? 0) - (prevEntry?.count ?? 0);
    if (count > 0) {
      structural.push({
        ref,
        name_ru: curEntry?.name_ru ?? prevEntry!.name_ru,
        count,
        texture: curEntry?.texture ?? prevEntry?.texture,
      });
    }
  });

  return {
    bloodRunes: Math.max(0, cur.bloodRunes - prev.bloodRunes),
    upgradeSlots: Math.max(0, cur.upgradeSlots - prev.upgradeSlots),
    glowstone: Math.max(0, cur.glowstone - prev.glowstone),
    beacons: Math.max(0, cur.beacons - prev.beacons),
    structural,
  };
}

export function tierBuildList(tier: number): BuildList {
  const tierData = ALTAR_TIERS.find((t) => t.tier === tier);
  if (!tierData || tierData.components.length === 0) return EMPTY_BUILD_LIST;
  return aggregateComponents(tierData.components);
}

export function tierDelta(tier: number): BuildList {
  if (tier <= 1) return EMPTY_BUILD_LIST;
  const cur = tierBuildList(tier);
  const prev = tierBuildList(tier - 1);
  return subtractBuildList(cur, prev);
}

export function unlocksAtTier(tier: number): { orb: BloodOrb | null; recipes: Recipe[] } {
  const orb = ORBS.find((o) => o.tier === tier) ?? null;
  const recipes = RECIPES.filter((r) => r.source === 'altar' && r.minTier === tier);
  return { orb, recipes };
}

export interface RuneInfo {
  id: string;
  name: string;
  nameEn: string;
  desc: string;
  icon: string;
  multiplierText: string;
}

export const ALTAR_RUNES: RuneInfo[] = [
  {
    id: "speed",
    name: "Руна скорости",
    nameEn: "Speed Rune",
    desc: "Ускоряет процесс наполнения предметов на кровавом алтаре на 20% аддитивно.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/SpeedRune.png",
    multiplierText: "+20% скорости крафта",
  },
  {
    id: "sacrifice",
    name: "Руна жертвенности",
    nameEn: "Rune of Sacrifice",
    desc: "Увеличивает количество LP, получаемое при принесении мобов в жертву Кинжалом жертвоприношения на 10%.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/RuneOfSacrifice.png",
    multiplierText: "+10% LP от жертв",
  },
  {
    id: "self_sacrifice",
    name: "Руна самопожертвования",
    nameEn: "Rune of Self-Sacrifice",
    desc: "Увеличивает количество LP, получаемое при использовании Жертвенного кинжала на себе на 10%.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/RuneOfSelfSacrifice.png",
    multiplierText: "+10% LP от собственной крови",
  },
  {
    id: "capacity",
    name: "Руна вместимости",
    nameEn: "Rune of Capacity",
    desc: "Увеличивает базовую ёмкость внутреннего резервуара алтаря на 2 000 LP за каждую руну.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/AltarCapacityRune.png",
    multiplierText: "+2 000 LP к емкости алтаря",
  },
  {
    id: "superior_capacity",
    name: "Руна превосходной вместимости",
    nameEn: "Rune of Augmented Capacity",
    desc: "Увеличивает ёмкость внутреннего резервуара алтаря на 10% мультипликативно.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/BetterCapacityRune.png",
    multiplierText: "+10% (мультипликативно)",
  },
  {
    id: "dislocation",
    name: "Руна перемещения",
    nameEn: "Rune of Dislocation",
    desc: "Увеличивает скорость закачки и выкачки крови жидкостными трубами на 20% аддитивно.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/DislocationRune.png",
    multiplierText: "+20% к скорости передачи крови",
  },
  {
    id: "acceleration",
    name: "Руна ускорения",
    nameEn: "Acceleration Rune",
    desc: "Сокращает задержку между операциями алтаря на 1 тик (вплоть до мгновенного 1 тика).",
    icon: "/bloodmagic/blocks/alchemicalwizardry/AccelerationRune.png",
    multiplierText: "-1 тик к кулдауну",
  },
  {
    id: "efficiency",
    name: "Руна эффективности",
    nameEn: "Rune of the Orb",
    desc: "Увеличивает максимальную ёмкость кровавых шаров на 2% за каждую руну.",
    icon: "/bloodmagic/blocks/alchemicalwizardry/EfficiencyRune.png",
    multiplierText: "+2% к емкости шаров крови",
  },
];

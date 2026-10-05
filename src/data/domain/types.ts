// Blood Magic domain types
export type RuneKind = 'water' | 'fire' | 'earth' | 'air' | 'dusk' | 'dawn' | 'blank';

export type CrystalLevel = number;

export interface BloodOrb {
  field: string;
  name_en: string;
  name_ru: string;
  capacity_LP: number;
  tier: number;
  consumptionRate: number;
  icon?: string;
}

export interface AltarBlock {
  x: number;
  y: number;
  z: number;
  ref: string;
  meta: number;
  name_ru: string;
  isBloodRune: boolean;
  isUpgradeSlot: boolean;
  isPlacement: boolean;
}

export interface AltarTier {
  tier: number;
  runeCount: number;
  upgradeSlots: number;
  note?: string;
  components: readonly AltarBlock[];
}

export interface RitualRune {
  x: number;
  y: number;
  z: number;
  rune: RuneKind;
}

export interface Ritual {
  key: string;
  name_en: string;
  name_ru: string;
  purpose_ru: string;
  effect: string;
  crystalLevel: CrystalLevel;
  activation_LP: number;
  upkeep_LP_per_tick: number;
  refreshTicks: number;
  runeCount: number;
  runeBreakdown: Partial<Record<RuneKind, number>>;
  description_en: string;
  guidebookKey: string;
  layout: readonly RitualRune[];
}

export interface ItemRef {
  ref?: string;
  vanilla?: string;
  name_en: string;
  name_ru: string;
  icon?: string;
}

export interface Recipe {
  source: 'altar' | 'alchemy' | 'crafting' | 'binding' | 'summoning';
  addon?: 'bloodarsenal';
  output: ItemRef;
  inputs: readonly ItemRef[];
  minTier?: number;
  lp?: number;
  creativeOnly?: boolean;
  meta?: Record<string, unknown>;
}

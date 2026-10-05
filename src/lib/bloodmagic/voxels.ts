import { ALTAR_TIERS } from '@/data/bloodmagic/altar.data';
import type { Ritual, RuneKind } from '@/types/bloodmagic';

export interface VoxelTextures {
  top: string;
  bottom?: string;
  sides: string;
}

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  textures: VoxelTextures;
  label: string;
  upgrade?: boolean;
  model?: 'altar';
}

const BM = '/bloodmagic/blocks/alchemicalwizardry/';
const VAN = '/bloodmagic/vanilla/blocks/';

export function getAltarVoxels(tier: number): VoxelBlock[] {
  const tierData = ALTAR_TIERS.find((t) => t.tier === tier);

  const centralAltar: VoxelBlock = {
    x: 0,
    y: 0,
    z: 0,
    textures: {
      top: `${BM}BloodAltar_Top.png`,
      bottom: `${BM}BloodAltar_Bottom.png`,
      sides: `${BM}BloodAltar_SideType1.png`,
    },
    label: 'Кровавый алтарь (центр)',
    upgrade: false,
    model: 'altar',
  };

  if (!tierData || tierData.components.length === 0) {
    return [centralAltar];
  }

  const components: VoxelBlock[] = tierData.components.map((block) => {
    let top = `${BM}BlankRune.png`;
    let sides = `${BM}BlankRune.png`;
    let bottom = `${BM}BlankRune.png`;

    if (block.isPlacement || block.name_ru === 'Светящийся камень') {
      top = `${VAN}glowstone.png`;
      sides = `${VAN}glowstone.png`;
      bottom = `${VAN}glowstone.png`;
    } else if (block.ref === 'largeBloodStoneBrick' || block.name_ru === 'Большой кровавый кирпич') {
      top = `${BM}LargeBloodStoneBrick.png`;
      sides = `${BM}LargeBloodStoneBrick.png`;
      bottom = `${BM}LargeBloodStoneBrick.png`;
    } else if (block.ref === 'blockCrystal' || block.name_ru === 'Кристальное скопление') {
      top = `${BM}ShardCluster.png`;
      sides = `${BM}ShardCluster.png`;
      bottom = `${BM}ShardCluster.png`;
    } else if (block.name_ru === 'Маяк') {
      top = `${VAN}beacon_top.png`;
      sides = `${VAN}beacon_side.png`;
      bottom = `${VAN}beacon_bottom.png`;
    }
 else if (block.name_ru === 'Булыжник') {
      top = `${VAN}cobblestone.png`;
      sides = `${VAN}cobblestone.png`;
      bottom = `${VAN}cobblestone.png`;
    }

    return {
      x: block.x,
      y: block.y,
      z: block.z,
      textures: { top, bottom, sides },
      label: block.name_ru,
      upgrade: block.isUpgradeSlot,
    };
  });

  return [centralAltar, ...components];
}

const RUNE_LABELS: Record<RuneKind, string> = {
  water: 'Камень воды',
  fire: 'Камень огня',
  earth: 'Камень земли',
  air: 'Камень воздуха',
  dusk: 'Камень сумрака',
  dawn: 'Камень света',
  blank: 'Ритуальный камень',
};

const RUNE_TEXTURES: Record<RuneKind, string> = {
  water: 'WaterRitualStone.png',
  fire: 'FireRitualStone.png',
  earth: 'EarthRitualStone.png',
  air: 'AirRitualStone.png',
  dusk: 'DuskRitualStone.png',
  dawn: 'LightRitualStone.png',
  blank: 'RitualStone.png',
};

export function getRitualVoxels(ritual: Ritual): VoxelBlock[] {
  const masterStone: VoxelBlock = {
    x: 0,
    y: 0,
    z: 0,
    textures: {
      top: `${BM}MasterStone.png`,
      bottom: `${BM}MasterStone.png`,
      sides: `${BM}MasterStone.png`,
    },
    label: 'Мастер-камень ритуала (центр)',
  };

  const hasMaster = ritual.layout.some((r) => r.x === 0 && r.y === 0 && r.z === 0);

  const runes: VoxelBlock[] = ritual.layout.map((r) => {
    const tex = `${BM}${RUNE_TEXTURES[r.rune]}`;
    return {
      x: r.x,
      y: r.y,
      z: r.z,
      textures: { top: tex, bottom: tex, sides: tex },
      label: RUNE_LABELS[r.rune] || 'Ритуальный камень',
    };
  });

  return hasMaster ? runes : [masterStone, ...runes];
}

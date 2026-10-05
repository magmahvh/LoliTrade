import { ALTAR_TIERS } from '@/data/bloodmagic/altar.data';
import type { AltarBlock } from '@/types/bloodmagic';

export type LayerCellKind =
  | 'altar'
  | 'upgrade'
  | 'rune'
  | 'placement'
  | 'brick'
  | 'crystal'
  | 'beacon'
  | 'cobblestone'
  | 'empty';

export interface LayerCell {
  x: number;
  z: number;
  kind: LayerCellKind;
  name_ru: string;
  ref?: string;
  meta?: number;
  texture: string | null;
}

export interface AltarLayer {
  y: number;
  label: string;
  count: number;
  width: number;
  height: number;
  minX: number;
  minZ: number;
  cells: LayerCell[];
}

const KIND_PRIORITY: Record<LayerCellKind, number> = {
  altar: 10,
  beacon: 9,
  crystal: 8,
  brick: 7,
  placement: 6,
  upgrade: 5,
  rune: 4,
  cobblestone: 3,
  empty: 0,
};

export function getBlockTexture(kind: LayerCellKind): string | null {
  switch (kind) {
    case 'altar':
      return '/bloodmagic/blocks/alchemicalwizardry/BloodAltar_Top.png';
    case 'upgrade':
    case 'rune':
      return '/bloodmagic/blocks/alchemicalwizardry/BlankRune.png';
    case 'placement':
      return '/bloodmagic/vanilla/blocks/glowstone.png';
    case 'brick':
      return '/bloodmagic/blocks/alchemicalwizardry/LargeBloodStoneBrick.png';
    case 'crystal':
      return '/bloodmagic/blocks/alchemicalwizardry/ShardCluster.png';
    case 'beacon':
      return '/bloodmagic/vanilla/blocks/beacon.png';
    case 'cobblestone':
      return '/bloodmagic/vanilla/blocks/cobblestone.png';
    default:
      return null;
  }
}

export function layerLabel(y: number): string {
  if (y === 0) return 'Уровень алтаря (Y: 0)';
  if (y > 0) return `Верх +${y} (Y: +${y})`;
  return `Низ −${Math.abs(y)} (Y: ${y})`;
}

export function determineBlockKind(block: {
  ref?: string;
  name_ru?: string;
  isBloodRune?: boolean;
  isUpgradeSlot?: boolean;
  isPlacement?: boolean;
}): LayerCellKind {
  if (block.name_ru === 'Маяк') return 'beacon';
  if (block.ref === 'blockCrystal' || block.name_ru === 'Кристальное скопление') return 'crystal';
  if (block.ref === 'largeBloodStoneBrick' || block.name_ru === 'Большой кровавый кирпич') return 'brick';
  if (block.name_ru === 'Булыжник') return 'cobblestone';
  if (block.isPlacement || block.name_ru === 'Светящийся камень') return 'placement';
  if (block.isUpgradeSlot) return 'upgrade';
  if (block.isBloodRune) return 'rune';
  return 'rune';
}

function buildLayerGrid(y: number, blocks: readonly AltarBlock[]): Omit<AltarLayer, 'y' | 'label' | 'count'> {
  const map = new Map<string, { kind: LayerCellKind; name_ru: string; ref?: string; meta?: number }>();

  for (const b of blocks) {
    const key = `${b.x},${b.z}`;
    const kind = determineBlockKind(b);
    const existing = map.get(key);
    if (!existing || KIND_PRIORITY[kind] > KIND_PRIORITY[existing.kind]) {
      map.set(key, { kind, name_ru: b.name_ru, ref: b.ref, meta: b.meta });
    }
  }

  // На слое y=0 добавляем алтарь в центре (0,0)
  if (y === 0) {
    map.set('0,0', { kind: 'altar', name_ru: 'Алтарь крови' });
  }

  if (map.size === 0) {
    return { width: 0, height: 0, minX: 0, minZ: 0, cells: [] };
  }

  const xs = Array.from(map.keys()).map((k) => parseInt(k.split(',')[0]!, 10));
  const zs = Array.from(map.keys()).map((k) => parseInt(k.split(',')[1]!, 10));
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const width = maxX - minX + 1;
  const height = maxZ - minZ + 1;

  const cells: LayerCell[] = [];
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const entry = map.get(`${x},${z}`);
      const kind = entry?.kind ?? 'empty';
      cells.push({
        x,
        z,
        kind,
        name_ru: entry?.name_ru ?? '',
        ref: entry?.ref,
        meta: entry?.meta,
        texture: getBlockTexture(kind),
      });
    }
  }

  return { width, height, minX, minZ, cells };
}

export function altarLayers(tier: number): AltarLayer[] {
  const tierData = ALTAR_TIERS.find((t) => t.tier === tier);
  if (!tierData || tierData.components.length === 0) return [];

  const byY = new Map<number, AltarBlock[]>();
  for (const block of tierData.components) {
    const arr = byY.get(block.y) ?? [];
    arr.push(block);
    byY.set(block.y, arr);
  }

  if (!byY.has(0)) byY.set(0, []);

  const layers: AltarLayer[] = [];
  Array.from(byY.entries()).forEach(([y, blocks]) => {
    const grid = buildLayerGrid(y, blocks);
    const count = grid.cells.filter((c) => c.kind !== 'empty' && c.kind !== 'altar').length;
    layers.push({ y, label: layerLabel(y), count, ...grid });
  });

  // Больший Y первым (сверху вниз)
  layers.sort((a, b) => b.y - a.y);
  return layers;
}

export function altarOverview(tier: number): AltarLayer | null {
  const layers = altarLayers(tier);
  if (layers.length === 0) return null;

  const tierData = ALTAR_TIERS.find((t) => t.tier === tier);
  if (!tierData) return null;

  const map = new Map<string, { kind: LayerCellKind; name_ru: string; ref?: string; meta?: number }>();
  for (const layer of layers) {
    for (const cell of layer.cells) {
      if (cell.kind === 'empty') continue;
      const key = `${cell.x},${cell.z}`;
      const existing = map.get(key);
      if (!existing || KIND_PRIORITY[cell.kind] > KIND_PRIORITY[existing.kind]) {
        map.set(key, { kind: cell.kind, name_ru: cell.name_ru, ref: cell.ref, meta: cell.meta });
      }
    }
  }

  if (map.size === 0) return null;
  const xs = Array.from(map.keys()).map((k) => parseInt(k.split(',')[0]!, 10));
  const zs = Array.from(map.keys()).map((k) => parseInt(k.split(',')[1]!, 10));
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const width = maxX - minX + 1;
  const height = maxZ - minZ + 1;

  const cells: LayerCell[] = [];
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const entry = map.get(`${x},${z}`);
      const kind = entry?.kind ?? 'empty';
      cells.push({
        x,
        z,
        kind,
        name_ru: entry?.name_ru ?? '',
        ref: entry?.ref,
        meta: entry?.meta,
        texture: getBlockTexture(kind),
      });
    }
  }

  return {
    y: 0,
    label: 'Вся компоновка (вид сверху)',
    count: tierData.components.length,
    width,
    height,
    minX,
    minZ,
    cells,
  };
}

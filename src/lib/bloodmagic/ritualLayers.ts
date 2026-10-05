import type { Ritual, RitualRune, RuneKind } from '@/types/bloodmagic';

export type RitualCellKind = RuneKind | 'master' | 'empty';

export interface RitualCell {
  x: number;
  z: number;
  y?: number;
  kind: RitualCellKind;
  name_ru: string;
  texture: string | null;
}

export interface RitualLayer {
  y: number;
  label: string;
  count: number;
  width: number;
  height: number;
  minX: number;
  minZ: number;
  cells: RitualCell[];
}

export function getRitualRuneTexture(kind: RitualCellKind): string | null {
  switch (kind) {
    case 'master':
      return '/bloodmagic/blocks/alchemicalwizardry/MasterStone.png';
    case 'water':
      return '/bloodmagic/blocks/alchemicalwizardry/WaterRitualStone.png';
    case 'fire':
      return '/bloodmagic/blocks/alchemicalwizardry/FireRitualStone.png';
    case 'earth':
      return '/bloodmagic/blocks/alchemicalwizardry/EarthRitualStone.png';
    case 'air':
      return '/bloodmagic/blocks/alchemicalwizardry/AirRitualStone.png';
    case 'dusk':
      return '/bloodmagic/blocks/alchemicalwizardry/DuskRitualStone.png';
    case 'dawn':
      return '/bloodmagic/blocks/alchemicalwizardry/LightRitualStone.png';
    case 'blank':
      return '/bloodmagic/blocks/alchemicalwizardry/RitualStone.png';
    default:
      return null;
  }
}

export function getRitualRuneName(kind: RitualCellKind): string {
  switch (kind) {
    case 'master':
      return 'Мастер-камень ритуала (центр)';
    case 'water':
      return 'Водная руна';
    case 'fire':
      return 'Огненная руна';
    case 'earth':
      return 'Земляная руна';
    case 'air':
      return 'Воздушная руна';
    case 'dusk':
      return 'Сумеречная руна';
    case 'dawn':
      return 'Руна света';
    case 'blank':
      return 'Ритуальный камень';
    default:
      return '';
  }
}

const RITUAL_KIND_PRIORITY: Record<RitualCellKind, number> = {
  master: 10,
  dawn: 7,
  dusk: 6,
  fire: 5,
  water: 4,
  air: 3,
  earth: 2,
  blank: 1,
  empty: 0,
};

export function ritualLayers(ritual: Ritual): RitualLayer[] {
  const byY = new Map<number, RitualRune[]>();
  for (const rune of ritual.layout) {
    const list = byY.get(rune.y) ?? [];
    list.push(rune);
    byY.set(rune.y, list);
  }

  // Master ritual stone is always at y=0, x=0, z=0
  if (!byY.has(0)) byY.set(0, []);

  // Determine overall min/max bounds so all layers are centered consistently
  const allX = [0, ...ritual.layout.map((r) => r.x)];
  const allZ = [0, ...ritual.layout.map((r) => r.z)];
  const minX = Math.min(...allX);
  const maxX = Math.max(...allX);
  const minZ = Math.min(...allZ);
  const maxZ = Math.max(...allZ);
  const width = maxX - minX + 1;
  const height = maxZ - minZ + 1;

  const sortedYs = Array.from(byY.keys()).sort((a, b) => b - a);

  const layers: RitualLayer[] = [];

  for (const y of sortedYs) {
    const runes = byY.get(y) || [];
    const map = new Map<string, RitualRune>();
    for (const r of runes) {
      map.set(`${r.x},${r.z}`, r);
    }

    const cells: RitualCell[] = [];
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        if (x === 0 && z === 0 && y === 0) {
          cells.push({
            x,
            z,
            y,
            kind: 'master',
            name_ru: getRitualRuneName('master'),
            texture: getRitualRuneTexture('master'),
          });
        } else {
          const entry = map.get(`${x},${z}`);
          const kind: RitualCellKind = entry ? entry.rune : 'empty';
          cells.push({
            x,
            z,
            y,
            kind,
            name_ru: getRitualRuneName(kind),
            texture: getRitualRuneTexture(kind),
          });
        }
      }
    }

    const count = runes.length + (y === 0 ? 1 : 0);
    const label = y === 0 ? 'Уровень земли (Y: 0)' : `Верх +${y} (Y: +${y})`;
    layers.push({ y, label, count, width, height, minX, minZ, cells });
  }

  return layers;
}

export function ritualOverview(ritual: Ritual): RitualLayer {
  const allX = [0, ...ritual.layout.map((r) => r.x)];
  const allZ = [0, ...ritual.layout.map((r) => r.z)];
  const minX = Math.min(...allX);
  const maxX = Math.max(...allX);
  const minZ = Math.min(...allZ);
  const maxZ = Math.max(...allZ);
  const width = maxX - minX + 1;
  const height = maxZ - minZ + 1;

  const map = new Map<string, { kind: RitualCellKind; name_ru: string; y: number }>();

  // Center master stone
  map.set('0,0', {
    kind: 'master',
    name_ru: getRitualRuneName('master'),
    y: 0,
  });

  for (const r of ritual.layout) {
    const key = `${r.x},${r.z}`;
    const existing = map.get(key);
    if (!existing || RITUAL_KIND_PRIORITY[r.rune] > RITUAL_KIND_PRIORITY[existing.kind]) {
      map.set(key, {
        kind: r.rune,
        name_ru: getRitualRuneName(r.rune),
        y: r.y,
      });
    }
  }

  const cells: RitualCell[] = [];
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const entry = map.get(`${x},${z}`);
      const kind: RitualCellKind = entry?.kind ?? 'empty';
      cells.push({
        x,
        z,
        y: entry?.y,
        kind,
        name_ru: entry?.name_ru ?? '',
        texture: getRitualRuneTexture(kind),
      });
    }
  }

  return {
    y: 0,
    label: 'Вся компоновка (вид сверху)',
    count: ritual.layout.length + 1,
    width,
    height,
    minX,
    minZ,
    cells,
  };
}

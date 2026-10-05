export function maxDrainPerSecond(upkeepPerTick: number): number {
  return upkeepPerTick * 20;
}

export function minOrbDurationSeconds(capacityLP: number, upkeepPerTick: number): number {
  if (upkeepPerTick <= 0) return Infinity;
  return capacityLP / maxDrainPerSecond(upkeepPerTick);
}

export function formatDuration(seconds: number): string {
  if (!isFinite(seconds)) return '∞';
  const totalSec = Math.floor(seconds);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0 && m > 0) return `${h} ч ${m} мин`;
  if (h > 0) return `${h} ч`;
  if (m > 0) return `${m} мин`;
  return `${s} сек`;
}

export function formatLP(lp: number): string {
  return lp.toLocaleString('ru-RU');
}

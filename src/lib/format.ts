import { PriceItem } from "@/types/price";

export function formatItemQty(qty: string | number | undefined | null): string | null {
  if (!qty || qty === "1" || qty === 1 || qty === "—") return null;
  const str = String(qty).trim();
  if (/^\d+[\d\s]*$/.test(str)) {
    return `${str} шт.`;
  }
  return str;
}

export function formatTradeAnswer(item: PriceItem): string {
  const itemQty = item.qty ? String(item.qty).trim() : "1";
  const itemPrefix = /^\d+[\d\s]*$/.test(itemQty) ? `${itemQty}x` : itemQty;
  const itemPart = `${itemPrefix} ${item.name}`;

  if (!item.exchanges || item.exchanges.length === 0) {
    return `${itemPart}: обмен не указан`;
  }

  const exchangeParts = item.exchanges.map((ex) => {
    const isCoin = ex.coin || ex.name?.toLowerCase().includes("монет");
    if (isCoin) {
      return `${ex.qty} монет`;
    }
    const exQty = ex.qty ? String(ex.qty).trim() : "1";
    const prefix = /^\d+[\d\s]*$/.test(exQty) ? `${exQty}x` : exQty;
    return `${prefix} ${ex.name}`;
  });

  if (exchangeParts.length === 1) {
    return `${itemPart}: ${exchangeParts[0]}`;
  }

  const allExceptLast = exchangeParts.slice(0, -1).join(", ");
  const last = exchangeParts[exchangeParts.length - 1];
  return `${itemPart}: ${allExceptLast} или ${last}`;
}

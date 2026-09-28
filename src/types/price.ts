export interface ExchangeItem {
  qty: number | string;
  key: string | null;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  coin: boolean;
}

export interface PriceItem {
  id: number;
  key: string | null;
  customName: string | null;
  name: string;
  nameRaw: string | null;
  icon: string | null;
  imageUrl: string | null;
  itemId: number | null;
  itemMeta: number | null;
  section: string;
  mod: string | null;
  modName?: string;
  qty: string | number;
  exchanges: ExchangeItem[];
  comment: string | null;
  searchCount: number;
  updatedAt: string;
}

export interface PricesApiResponse {
  items: PriceItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  category: string;
  mods: { name: string; count: number }[];
  categoryCounts: {
    warps: number;
    coins: number;
    services: number;
  };
}

export interface PriceQueryParams {
  search?: string;
  category?: "warps" | "coins" | "services" | "all";
  mod?: string;
  section?: string;
  page?: number;
  limit?: number;
  sortBy?: "name" | "id" | "section" | "exchanges" | "searchCount";
  sortOrder?: "asc" | "desc";
}

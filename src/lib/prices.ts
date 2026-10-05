import fs from "fs";
import path from "path";
import { PriceItem, PriceQueryParams, PricesApiResponse } from "@/types/price";
import { matchItemName } from "@/lib/search";

let cachedItems: PriceItem[] | null = null;

const MOD_NAME_MAP: Record<string, string> = {
  lolienergistics: "LoliEnergistics",
  lolimagically: "LoliMagically",
  lolidimensions: "LoliDimensions",
  loli_technologies: "Loli Technologies",
  lolienergyrelics: "Loli Energy Relics",
  loli_elements_tm: "Loli Elements TM",
  avaritia: "Avaritia",
  Avaritia: "Avaritia",
  loli_dragon_might: "Dragon Might",
  loli_forestry: "Loli Forestry",
  loli_utility: "Loli Utility",
  draconicevolution: "Draconic Evolution",
  DraconicEvolution: "Draconic Evolution",
  forestry: "Forestry",
  Forestry: "Forestry",
  appliedenergistics2: "Applied Energistics 2",
  botania: "Botania",
  Botania: "Botania",
  alfheim: "Alfheim",
  ic2: "Industrial Craft 2",
  IC2: "Industrial Craft 2",
  thaumcraft: "Thaumcraft",
  Thaumcraft: "Thaumcraft",
  thaumictinkerer: "Thaumic Tinkerer",
  ThaumicTinkerer: "Thaumic Tinkerer",
  taintedmagic: "Tainted Magic",
  TaintedMagic: "Tainted Magic",
  forbiddenmagic: "Forbidden Magic",
  ForbiddenMagic: "Forbidden Magic",
  minecraft: "Minecraft",
  extrabees: "Forestry",
  ExtraBees: "Forestry",
  genetics: "Forestry",
  Genetics: "Forestry",
  magicbees: "Forestry",
  MagicBees: "Forestry",
  gendustry: "Forestry",
  uniresources: "UniResources",
  universalsingularities: "Loli Elements TM",
  awwayoftime: "Blood Magic",
  AWWayofTime: "Blood Magic",
  bloodarsenal: "Blood Arsenal",
  BloodArsenal: "Blood Arsenal",
  thermaldynamics: "Thermal Dynamics",
  ThermalDynamics: "Thermal Dynamics",
  tconstruct: "TConstruct",
  TConstruct: "TConstruct",
};

export function getItemCategory(item: PriceItem): "warps" | "coins" | "services" {
  if (item.section === "Услуги") return "services";
  if (item.section === "Цены в монетах") return "coins";
  return "warps";
}

export function getItemMod(item: PriceItem): string {
  if (item.section === "Услуги") {
    return "Услуги";
  }

  if (item.section === "Цены в монетах") {
    if (!item.key || item.key.startsWith("~entry:")) return "Прочее";
    const modId = item.key.split(":")[0];
    return MOD_NAME_MAP[modId] || MOD_NAME_MAP[modId.toLowerCase()] || modId;
  }

  return item.section;
}

export function getRawPrices(): PriceItem[] {
  if (cachedItems) {
    return cachedItems;
  }

  const filePath = path.join(process.cwd(), "prices");
  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const parsed: PriceItem[] = JSON.parse(fileContent);

    for (const item of parsed) {
      item.modName = getItemMod(item);

      // Expand "Вся адская руда" to list specific ores (3x exchange)
      if (item.name === "Вся адская руда") {
        item.exchanges = [
          { qty: 3, key: "minecraft:diamond_ore:0", name: "Алмазная руда", icon: "minecraft/diamond_ore_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "minecraft:emerald_ore:0", name: "Изумрудная руда", icon: "minecraft/emerald_ore_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "uniresources:oreUranium:0", name: "Урановая руда", icon: "uniresources/oreUranium_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "draconicevolution:draconium_ore:0", name: "Дракониевая руда", icon: "draconicevolution/draconium_ore_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "uniresources:orePlatinum:0", name: "Платиновая руда", icon: "uniresources/orePlatinum_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "uniresources:oreMithril:0", name: "Мифриловая руда", icon: "uniresources/oreMithril_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "appliedenergistics2:tile.OreQuartz:0", name: "Руда чистого кварца", icon: null, imageUrl: null, coin: false },
          { qty: 3, key: "minecraft:redstone_ore:0", name: "Красная руда", icon: "minecraft/redstone_ore_0.png", imageUrl: null, coin: false },
          { qty: 3, key: "minecraft:lapis_ore:0", name: "Лазуритовая руда", icon: "minecraft/lapis_ore_0.png", imageUrl: null, coin: false },
        ];
      }

      // Expand "Остальные руды"
      if (item.name === "Остальные руды") {
        item.exchanges = [
          { qty: 6, key: "minecraft:iron_ingot:0", name: "Железный слиток", icon: null, imageUrl: null, coin: false },
          { qty: 6, key: "minecraft:gold_ingot:0", name: "Золотой слиток", icon: null, imageUrl: null, coin: false },
          { qty: 6, key: null, name: "Медный/Оловянный слиток", icon: null, imageUrl: null, coin: false },
        ];
      }
    }

    // Add explicit nether ore items so users can search and view them directly
    const netherOreList: PriceItem[] = [
      {
        id: 10001,
        key: "minecraft:diamond_ore:0",
        customName: null,
        name: "Адская алмазная руда",
        nameRaw: null,
        icon: "minecraft/diamond_ore_0.png",
        imageUrl: null,
        itemId: 10001,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "minecraft:diamond_ore:0", name: "Алмазная руда", icon: "minecraft/diamond_ore_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10002,
        key: "minecraft:emerald_ore:0",
        customName: null,
        name: "Адская изумрудная руда",
        nameRaw: null,
        icon: "minecraft/emerald_ore_0.png",
        imageUrl: null,
        itemId: 10002,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "minecraft:emerald_ore:0", name: "Изумрудная руда", icon: "minecraft/emerald_ore_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10003,
        key: "uniresources:oreUranium:0",
        customName: null,
        name: "Адская урановая руда",
        nameRaw: null,
        icon: "uniresources/oreUranium_0.png",
        imageUrl: null,
        itemId: 10003,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "uniresources:oreUranium:0", name: "Урановая руда", icon: "uniresources/oreUranium_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10004,
        key: "draconicevolution:draconium_ore:0",
        customName: null,
        name: "Адская дракониевая руда",
        nameRaw: null,
        icon: "draconicevolution/draconium_ore_0.png",
        imageUrl: null,
        itemId: 10004,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "draconicevolution:draconium_ore:0", name: "Дракониевая руда", icon: "draconicevolution/draconium_ore_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10005,
        key: "uniresources:orePlatinum:0",
        customName: null,
        name: "Адская платиновая руда",
        nameRaw: null,
        icon: "uniresources/orePlatinum_0.png",
        imageUrl: null,
        itemId: 10005,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "uniresources:orePlatinum:0", name: "Платиновая руда", icon: "uniresources/orePlatinum_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10006,
        key: "uniresources:oreMithril:0",
        customName: null,
        name: "Адская мифриловая руда",
        nameRaw: null,
        icon: "uniresources/oreMithril_0.png",
        imageUrl: null,
        itemId: 10006,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "uniresources:oreMithril:0", name: "Мифриловая руда", icon: "uniresources/oreMithril_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10007,
        key: "minecraft:redstone_ore:0",
        customName: null,
        name: "Адская красная руда",
        nameRaw: null,
        icon: "minecraft/redstone_ore_0.png",
        imageUrl: null,
        itemId: 10007,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "minecraft:redstone_ore:0", name: "Красная руда", icon: "minecraft/redstone_ore_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10008,
        key: "minecraft:lapis_ore:0",
        customName: null,
        name: "Адская лазуритовая руда",
        nameRaw: null,
        icon: "minecraft/lapis_ore_0.png",
        imageUrl: null,
        itemId: 10008,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "minecraft:lapis_ore:0", name: "Лазуритовая руда", icon: "minecraft/lapis_ore_0.png", imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      },
      {
        id: 10009,
        key: "appliedenergistics2:tile.OreQuartz:0",
        customName: null,
        name: "Адская руда чистого кварца",
        nameRaw: null,
        icon: null,
        imageUrl: null,
        itemId: 10009,
        itemMeta: 0,
        section: "Обмен руд",
        mod: null,
        modName: "Обмен руд",
        qty: "1",
        exchanges: [
          { qty: 3, key: "appliedenergistics2:tile.OreQuartz:0", name: "Руда чистого кварца", icon: null, imageUrl: null, coin: false }
        ],
        comment: "1 адская = 3 обычных",
        searchCount: 0,
        updatedAt: new Date().toISOString()
      }
    ];

    cachedItems = [...parsed, ...netherOreList];
    return cachedItems;
  } catch (err) {
    console.error("Error reading prices file:", err);
    return [];
  }
}

export function queryPrices(params: PriceQueryParams): PricesApiResponse {
  const allItems = getRawPrices();
  const {
    search = "",
    category = "warps",
    mod = "",
    page = 1,
    limit = 40,
    sortBy = "name",
    sortOrder = "asc",
  } = params;

  let sourceItems: PriceItem[];

  if (category === "all") {
    sourceItems = allItems;
  } else if (category === "services") {
    sourceItems = allItems.filter((item) => getItemCategory(item) === "services");
  } else if (category === "coins") {
    sourceItems = allItems.filter((item) => getItemCategory(item) === "coins");
  } else {
    // Strictly warps (no merged coin prices)
    sourceItems = allItems.filter((item) => getItemCategory(item) === "warps");
  }

  // Compute available mods in this category with counts
  const modCountsMap = new Map<string, number>();
  for (const item of sourceItems) {
    const m = item.modName || getItemMod(item);
    modCountsMap.set(m, (modCountsMap.get(m) || 0) + 1);
  }

  const availableMods = Array.from(modCountsMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"));

  // 1. Filter by Mod
  let filtered = sourceItems;
  if (mod && mod !== "all") {
    filtered = filtered.filter(
      (item) => (item.modName || getItemMod(item)).toLowerCase() === mod.toLowerCase()
    );
  }

  // 2. Strict Smart Search ONLY by item name (layout-switching, prefix, fuzzy typo tolerance)
  let isSearchActive = false;
  const scoreMap = new Map<number, number>();

  if (search.trim() !== "") {
    isSearchActive = true;
    const scoredItems = filtered
      .map((item) => {
        const score = matchItemName(item.name, item.customName, search);
        return { item, score };
      })
      .filter((entry) => entry.score > 0);

    for (const s of scoredItems) {
      scoreMap.set(s.item.id, s.score);
    }
    filtered = scoredItems.map((s) => s.item);
  }

  // 3. Sort
  filtered = [...filtered].sort((a, b) => {
    if (isSearchActive) {
      const scoreA = scoreMap.get(a.id) || 0;
      const scoreB = scoreMap.get(b.id) || 0;
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
    }

    let comp = 0;
    switch (sortBy) {
      case "name":
        comp = (a.name || "").localeCompare(b.name || "", "ru");
        break;
      case "section":
        comp = (a.section || "").localeCompare(b.section || "", "ru");
        break;
      case "exchanges":
        comp = (b.exchanges?.length || 0) - (a.exchanges?.length || 0);
        break;
      case "id":
      default:
        comp = a.id - b.id;
        break;
    }
    return sortOrder === "desc" ? -comp : comp;
  });

  const total = filtered.length;
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(10, Number(limit) || 40));
  const totalPages = Math.ceil(total / safeLimit) || 1;
  const startIndex = (safePage - 1) * safeLimit;
  const paginatedItems = filtered.slice(startIndex, startIndex + safeLimit);

  // Global counts
  const warpsCount = allItems.filter((i) => getItemCategory(i) === "warps").length;
  const coinsCount = allItems.filter((i) => getItemCategory(i) === "coins").length;
  const servicesCount = allItems.filter((i) => getItemCategory(i) === "services").length;

  return {
    items: paginatedItems,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages,
    category,
    mods: availableMods,
    categoryCounts: {
      warps: warpsCount,
      coins: coinsCount,
      services: servicesCount,
    },
  };
}

export function getItemById(id: number): PriceItem | undefined {
  const allItems = getRawPrices();
  return allItems.find((item) => item.id === id);
}

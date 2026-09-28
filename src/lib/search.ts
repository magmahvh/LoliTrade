// Keyboard layout switch mapping
const EN_TO_RU: Record<string, string> = {
  q: "й", w: "ц", e: "у", r: "к", t: "е", y: "н", u: "г", i: "ш", o: "щ", p: "з", "[": "х", "]": "ъ",
  a: "ф", s: "ы", d: "в", f: "а", g: "п", h: "р", j: "о", k: "л", l: "д", ";": "ж", "'": "э",
  z: "я", x: "ч", c: "с", v: "м", b: "и", n: "т", m: "ь", ",": "б", ".": "ю",
  "`": "ё", "~": "Ё", "@": '"', "#": "№", "$": ";", "^": ":", "&": "?",
};

const RU_TO_EN: Record<string, string> = {};
for (const [en, ru] of Object.entries(EN_TO_RU)) {
  RU_TO_EN[ru] = en;
}

export function switchLayout(text: string): string {
  const lower = text.toLowerCase();
  let enCount = 0;
  let ruCount = 0;

  for (const ch of lower) {
    if (ch >= "a" && ch <= "z") enCount++;
    else if (ch >= "а" && ch <= "я") ruCount++;
  }

  if (enCount >= ruCount) {
    return lower.split("").map((c) => EN_TO_RU[c] || c).join("");
  } else {
    return lower.split("").map((c) => RU_TO_EN[c] || c).join("");
  }
}

/**
 * Standard Levenshtein edit distance
 */
export function levenshtein(a: string, b: string): number {
  const an = a.length;
  const bn = b.length;
  if (an === 0) return bn;
  if (bn === 0) return an;

  const row = new Array(an + 1);
  for (let i = 0; i <= an; i++) row[i] = i;

  for (let i = 1; i <= bn; i++) {
    let prev = i;
    for (let j = 1; j <= an; j++) {
      let val: number;
      if (b[i - 1] === a[j - 1]) {
        val = row[j - 1];
      } else {
        val = Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      }
      row[j - 1] = prev;
      prev = val;
    }
    row[an] = prev;
  }
  return row[an];
}

/**
 * Normalizes text for search (removes extra symbols, lowercases)
 */
export function normalizeText(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е").trim();
}

/**
 * Matches item strictly by its NAME.
 * Returns match score > 0 if matched, 0 if not.
 */
export function matchItemName(itemName: string | null | undefined, customName: string | null | undefined, rawQuery: string): number {
  if (!rawQuery || rawQuery.trim() === "") return 1;

  const names = [itemName, customName].filter(Boolean) as string[];
  if (names.length === 0) return 0;

  const queryOrig = normalizeText(rawQuery);
  const querySwitched = normalizeText(switchLayout(rawQuery));

  // Query variations
  const queries = Array.from(new Set([queryOrig, querySwitched])).filter((q) => q.length > 0);

  let bestScore = 0;

  for (const rawName of names) {
    const name = normalizeText(rawName);

    for (const q of queries) {
      // 1. Exact match
      if (name === q) {
        bestScore = Math.max(bestScore, 100);
        continue;
      }

      // 2. Starts with query (incomplete prefix)
      if (name.startsWith(q)) {
        bestScore = Math.max(bestScore, 85);
        continue;
      }

      // 3. Substring match anywhere in the name
      if (name.includes(q)) {
        bestScore = Math.max(bestScore, 70);
        continue;
      }

      // 4. Word-by-word matching (e.g. "энерг ячейка" or typos)
      const qWords = q.split(/[\s,.:()\-+]+/).filter((w) => w.length > 0);
      const nameWords = name.split(/[\s,.:()\-+]+/).filter((w) => w.length > 0);

      if (qWords.length > 0) {
        let matchedWordsCount = 0;

        for (const qw of qWords) {
          let wordMatchFound = false;

          for (const nw of nameWords) {
            // Check prefix / substring
            if (nw.startsWith(qw) || nw.includes(qw)) {
              wordMatchFound = true;
              break;
            }

            // Check fuzzy / typo tolerance
            if (qw.length >= 3) {
              const targetLen = Math.min(nw.length, qw.length);
              const nwPrefix = nw.slice(0, targetLen);
              const maxAllowedDist = qw.length <= 4 ? 1 : qw.length <= 7 ? 2 : 3;
              const dist = levenshtein(nwPrefix, qw);

              if (dist <= maxAllowedDist) {
                wordMatchFound = true;
                break;
              }
            }
          }

          if (wordMatchFound) {
            matchedWordsCount++;
          }
        }

        if (matchedWordsCount === qWords.length) {
          bestScore = Math.max(bestScore, 50);
        }
      }
    }
  }

  return bestScore;
}

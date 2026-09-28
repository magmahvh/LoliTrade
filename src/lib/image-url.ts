export const LOCAL_IMAGE_BASE_URL = "/images";
export const REMOTE_IMAGE_BASE_URL = "https://lolistaff.cloud/images";

/**
 * Derives the image path from item key (e.g. "minecraft:iron_block:0" -> "minecraft/iron_block_0.png")
 */
export function keyToIconPath(key: string | null | undefined): string | null {
  if (!key) return null;
  const parts = key.split(":");
  if (parts.length >= 3) {
    return `${parts[0]}/${parts[1]}_${parts[2]}.png`;
  } else if (parts.length === 2) {
    return `${parts[0]}/${parts[1]}.png`;
  }
  return null;
}

/**
 * Returns URL for an item's icon served locally from /images/
 */
export function getItemImageUrl(item: {
  icon?: string | null;
  imageUrl?: string | null;
  key?: string | null;
}): string {
  // If icon is provided
  if (item.icon && item.icon.trim() !== "") {
    const cleanPath = item.icon.startsWith("/") ? item.icon.slice(1) : item.icon;
    return `${LOCAL_IMAGE_BASE_URL}/${cleanPath}`;
  }

  // Derived from key
  const derived = keyToIconPath(item.key);
  if (derived) {
    return `${LOCAL_IMAGE_BASE_URL}/${derived}`;
  }

  // If external imageUrl is present
  if (item.imageUrl && (item.imageUrl.startsWith("http://") || item.imageUrl.startsWith("https://"))) {
    return item.imageUrl;
  }

  return "";
}

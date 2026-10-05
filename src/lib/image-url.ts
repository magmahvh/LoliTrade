export const LOCAL_IMAGE_BASE_URL = "/images";
export const REMOTE_IMAGE_BASE_URL = "https://lolistaff.cloud/images";
export const CDN_IMAGE_BASE_URL = "https://cdn.lolistaff.cloud/prices";

/**
 * Derives the image path from item key (e.g. "minecraft:iron_block:0" -> "minecraft/iron_block_0.png")
 */
export function keyToIconPath(key: string | null | undefined): string | null {
  if (!key || key.startsWith("~entry:")) return null;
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
    let cleanPath = item.icon.trim();

    // If it is a remote CDN price image, map to local /images/prices/<file>
    if (cleanPath.startsWith("https://cdn.lolistaff.cloud/prices/")) {
      const filename = cleanPath.split("/").pop();
      return `${LOCAL_IMAGE_BASE_URL}/prices/${filename}`;
    }

    // If it is any other absolute HTTP/HTTPS URL
    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }

    // Normalize leading slashes and prevent double /images/
    if (cleanPath.startsWith("/images/")) {
      cleanPath = cleanPath.slice("/images/".length);
    } else if (cleanPath.startsWith("images/")) {
      cleanPath = cleanPath.slice("images/".length);
    } else if (cleanPath.startsWith("/")) {
      cleanPath = cleanPath.slice(1);
    }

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

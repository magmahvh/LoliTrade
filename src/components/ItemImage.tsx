"use client";

import React, { useState } from "react";
import { getItemImageUrl, REMOTE_IMAGE_BASE_URL, CDN_IMAGE_BASE_URL } from "@/lib/image-url";
import { Box } from "lucide-react";

interface ItemImageProps {
  icon?: string | null;
  imageUrl?: string | null;
  itemKey?: string | null;
  name: string;
  size?: number;
  className?: string;
}

export function ItemImage({
  icon,
  imageUrl,
  itemKey,
  name,
  size = 48,
  className = "",
}: ItemImageProps) {
  const [useRemoteFallback, setUseRemoteFallback] = useState(false);
  const [error, setError] = useState(false);

  let currentSrc = getItemImageUrl({ icon, imageUrl, key: itemKey });
  if (useRemoteFallback && currentSrc.startsWith("/images/")) {
    if (currentSrc.startsWith("/images/prices/")) {
      currentSrc = currentSrc.replace("/images/prices/", `${CDN_IMAGE_BASE_URL}/`);
    } else {
      currentSrc = currentSrc.replace("/images/", `${REMOTE_IMAGE_BASE_URL}/`);
    }
  }

  const handleError = () => {
    if (!useRemoteFallback && currentSrc.startsWith("/images/")) {
      setUseRemoteFallback(true);
    } else {
      setError(true);
    }
  };

  if (error || !currentSrc) {
    return (
      <div
        className={`flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 select-none flex-shrink-0 ${className}`}
        style={{ width: size, height: size }}
        title={name}
      >
        <Box size={Math.round(size * 0.55)} className="text-zinc-500" />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-1 overflow-hidden flex-shrink-0 transition-colors ${className}`}
      style={{ width: size, height: size }}
      title={name}
    >
      <img
        src={currentSrc}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        onError={handleError}
        className="max-w-full max-h-full object-contain [image-rendering:pixelated]"
      />
    </div>
  );
}

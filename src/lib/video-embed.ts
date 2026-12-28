export interface ParsedVideoEmbed {
  provider: "youtube" | "vimeo" | "none";
  embedUrl: string | null;
}

export function parseVideoEmbedUrl(raw: string | null | undefined): ParsedVideoEmbed {
  const input = (raw ?? "").trim();
  if (!input) return { provider: "none", embedUrl: null };

  // YouTube patterns
  const ytMatch = input.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return {
      provider: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo patterns
  const vimeoMatch = input.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (vimeoMatch?.[1]) {
    return {
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  return { provider: "none", embedUrl: null };
}

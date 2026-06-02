/**
 * Convert #RRGGBB to shadcn HSL channel string: "H S% L%"
 */
export function hexToHslChannels(hex) {
  const normalized = hex?.trim().replace(/^#/, "");
  if (!normalized || ![3, 6].includes(normalized.length)) {
    return null;
  }

  let r;
  let g;
  let b;

  if (normalized.length === 3) {
    r = parseInt(normalized[0] + normalized[0], 16);
    g = parseInt(normalized[1] + normalized[1], 16);
    b = parseInt(normalized[2] + normalized[2], 16);
  } else {
    r = parseInt(normalized.slice(0, 2), 16);
    g = parseInt(normalized.slice(2, 4), 16);
    b = parseInt(normalized.slice(4, 6), 16);
  }

  if ([r, g, b].some((n) => Number.isNaN(n))) return null;

  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/** Pick readable text on primary background */
export function primaryForegroundChannels(hex) {
  const normalized = hex?.trim().replace(/^#/, "");
  if (!normalized) return "210 40% 98%";

  const parse = (pair) => parseInt(pair, 16);
  const r =
    normalized.length === 3
      ? parse(normalized[0] + normalized[0])
      : parse(normalized.slice(0, 2));
  const g =
    normalized.length === 3
      ? parse(normalized[1] + normalized[1])
      : parse(normalized.slice(2, 4));
  const b =
    normalized.length === 3
      ? parse(normalized[2] + normalized[2])
      : parse(normalized.slice(4, 6));

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "222.2 47.4% 11.2%" : "210 40% 98%";
}

export function applyPrimaryThemeColor(hex, root = document.documentElement) {
  const channels = hexToHslChannels(hex);
  if (!channels) return;

  root.style.setProperty("--primary", channels);
  root.style.setProperty("--ring", channels);
  root.style.setProperty("--primary-foreground", primaryForegroundChannels(hex));
}

export function clearPrimaryThemeColor(root = document.documentElement) {
  root.style.removeProperty("--primary");
  root.style.removeProperty("--ring");
  root.style.removeProperty("--primary-foreground");
}

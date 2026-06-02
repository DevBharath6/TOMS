const PROVIDERS = [
  {
    id: "teams",
    label: "Microsoft Teams",
    shortLabel: "Teams",
    match: (host) => host.includes("teams.microsoft.com") || host.includes("teams.live.com"),
  },
  {
    id: "google_meet",
    label: "Google Meet",
    shortLabel: "Meet",
    match: (host) => host.includes("meet.google.com"),
  },
  {
    id: "zoom",
    label: "Zoom",
    shortLabel: "Zoom",
    match: (host) => host.includes("zoom.us") || host.endsWith(".zoom.us"),
  },
];

export function detectMeetingProvider(url) {
  if (!url || typeof url !== "string") {
    return { id: "unknown", label: "Meeting", shortLabel: "Meeting" };
  }

  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    const found = PROVIDERS.find((p) => p.match(host));
    if (found) {
      return { id: found.id, label: found.label, shortLabel: found.shortLabel };
    }
  } catch {
    /* invalid URL */
  }

  return { id: "unknown", label: "Meeting", shortLabel: "Meeting" };
}

export function isValidMeetingUrl(url) {
  if (!url?.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

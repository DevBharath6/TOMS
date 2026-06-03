export const advertisementTypes = [
  "hero_banner",
  "announcement",
  "placement_highlight",
  "event",
  "promotional_card",
];

export const advertisementStatuses = ["draft", "active", "expired"];

export const displayAreas = [
  "homepage_hero",
  "announcement_strip",
  "events",
  "placement_highlights",
];

export const advertisementTypeLabels = {
  hero_banner: "Hero banner",
  announcement: "Announcement",
  placement_highlight: "Placement highlight",
  event: "Event",
  promotional_card: "Promotional card",
};

export const advertisementStatusLabels = {
  draft: "Draft",
  active: "Active",
  expired: "Expired",
};

export const displayAreaLabels = {
  homepage_hero: "Homepage hero",
  announcement_strip: "Announcement strip",
  events: "Events",
  placement_highlights: "Placement highlights",
};

/** Default display area per type when not explicitly set */
export const defaultDisplayAreaByType = {
  hero_banner: "homepage_hero",
  announcement: "announcement_strip",
  event: "events",
  placement_highlight: "placement_highlights",
  promotional_card: "announcement_strip",
};

export const formatAdvertisementDates = (startDate, endDate) => {
  if (!startDate && !endDate) return "Always visible";
  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : "—");
  return `${fmt(startDate)} → ${fmt(endDate)}`;
};

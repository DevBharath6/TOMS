const LINK_KEYS = ["whatsapp", "telegram", "discord"];

const LABELS = {
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  discord: "Discord",
};

export const emptyCommunityLinks = () => ({
  whatsapp: "",
  telegram: "",
  discord: "",
});

export const normalizeCommunityLinks = (input) => {
  if (!input || typeof input !== "object") {
    return emptyCommunityLinks();
  }

  return {
    whatsapp: String(input.whatsapp ?? "").trim(),
    telegram: String(input.telegram ?? "").trim(),
    discord: String(input.discord ?? "").trim(),
  };
};

const isValidHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const validateCommunityLinks = (input) => {
  const links = normalizeCommunityLinks(input);
  const errors = [];

  for (const key of LINK_KEYS) {
    const value = links[key];
    if (!value) continue;
    if (value.length > 500) {
      errors.push(`${LABELS[key]} link cannot exceed 500 characters`);
      continue;
    }
    if (!isValidHttpUrl(value)) {
      errors.push(`${LABELS[key]} link must be a valid http or https URL`);
    }
  }

  return errors;
};

export const applyCommunityLinksToProgram = (program, links) => {
  const normalized = normalizeCommunityLinks(links);
  program.communityLinks = normalized;
  program.markModified("communityLinks");
};

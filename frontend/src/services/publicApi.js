const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

async function publicRequest(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data.data;
}

export const fetchPublicBranding = () => publicRequest("/public/branding");

export const fetchPublicPrograms = async (search = "") => {
  const q = search ? `?search=${encodeURIComponent(search)}` : "";
  const data = await publicRequest(`/public/programs${q}`);
  return data.programs;
};

export const fetchPublicProgram = async (code) => {
  const data = await publicRequest(`/public/programs/${encodeURIComponent(code)}`);
  return data.program;
};

export const fetchPublicProgramSessions = async (code) =>
  publicRequest(`/public/programs/${encodeURIComponent(code)}/sessions`);

export const fetchPublicAdvertisements = async (area) => {
  const q = area ? `?area=${encodeURIComponent(area)}` : "";
  return publicRequest(`/public/advertisements${q}`);
};

export const fetchPublicContact = () => publicRequest("/public/contact");

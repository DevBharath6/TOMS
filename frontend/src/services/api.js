const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const getAuthToken = () => localStorage.getItem("toms_token");

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("toms_token", token);
  } else {
    localStorage.removeItem("toms_token");
  }
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.errors = data.errors || [];
    error.data = data.data ?? null;
    throw error;
  }

  return data;
};

export { API_BASE_URL };

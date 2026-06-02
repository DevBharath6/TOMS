import { apiRequest } from "@/services/api";

/**
 * Authenticate user and return JWT + profile.
 * @see docs/API_SPECIFICATION_v1.md — POST /auth/login
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ token: string, user: object }>}
 */
export const login = async (credentials) => {
  const response = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    }),
  });

  if (!response?.data?.token) {
    throw new Error("Invalid response from server");
  }

  return response.data;
};

/**
 * Fetch the currently authenticated user.
 * @see docs/API_SPECIFICATION_v1.md — GET /auth/me
 * @returns {Promise<object>}
 */
export const getCurrentUser = async () => {
  const response = await apiRequest("/auth/me");
  return response.data.user;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const response = await apiRequest("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return response.data;
};

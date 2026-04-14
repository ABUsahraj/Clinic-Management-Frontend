import { apiFetch } from "./api";

// POST /api/Auth/Login
export const loginApi = (data) =>
  apiFetch("/api/Auth/Login", {
    method: "POST",
    body: JSON.stringify(data),
  });

// POST /api/Auth/Register
export const registerApi = (data) =>
  apiFetch("/api/Auth/Register", {
    method: "POST",
    body: JSON.stringify(data),
  });

// GET /api/Auth/Profile
export const getProfileApi = () =>
  apiFetch("/api/Auth/Profile");

// PUT /api/Auth/Profile
export const updateProfileApi = (data) =>
  apiFetch("/api/Auth/Profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });

// POST /api/Auth/RevokeToken
export const revokeTokenApi = () =>
  apiFetch("/api/Auth/RevokeToken", {
    method: "POST",
    body: JSON.stringify({}),
  }).catch(() => {}); // silently ignore

// GET /api/Auth/RefreshToken
export const refreshTokenApi = () =>
  apiFetch("/api/Auth/RefreshToken");

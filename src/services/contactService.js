import { apiFetch } from "./api";

// POST /api/Contact/Send
export const sendContactMessage = (data) =>
  apiFetch("/api/Contact/Send", {
    method: "POST",
    body: JSON.stringify(data),
  });

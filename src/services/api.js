// رابط الـ API من .env
export const API_URL = import.meta.env.VITE_API_URL ?? "https://localhost:7000";

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem("shifa_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const refreshed = await fetch(`${API_URL}/api/Auth/RefreshToken`, {
    });
    if (refreshed.ok) {
      const data = await refreshed.json();
      if (data.token) {
        localStorage.setItem("shifa_token", data.token);
        return apiFetch(endpoint, options);
      }
    }
    localStorage.removeItem("shifa_token");
    window.location.href = "/login";
    return;
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "حدث خطأ في الاتصال بالخادم" }));
    throw new Error(error.message || "حدث خطأ غير متوقع");
  }

  return response.json();
};

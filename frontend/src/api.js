const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");

async function request(url, options = {}) {
  const res = await fetch(`${API_URL}${url}`, {
    credentials: "include",

    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },

    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(
      data.message || "Request failed"
    );

    error.status = res.status;
    error.code = data.code;

    throw error;
  }

  return data;
}

export const api = {
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    }),

  logout: () =>
    request("/api/auth/logout", {
      method: "POST",
    }),

  checkAuth: () =>
    request("/api/auth/me"),

  config: () =>
    request("/api/swipe/config"),

  today: () =>
    request("/api/swipe/today"),

  swipeIn: () =>
    request("/api/swipe/in", {
      method: "POST",
    }),

  swipeOut: (confirmShort = false) =>
    request("/api/swipe/out", {
      method: "POST",
      body: JSON.stringify({
        confirmShort,
      }),
    }),

  endDay: () =>
    request("/api/swipe/end-day", {
      method: "POST",
    }),

  history: () =>
    request("/api/history"),

  day: (date) =>
    request(`/api/history/${date}`),

  edit: (id, timestamp) =>
    request(`/api/swipe/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        timestamp,
      }),
    }),

  remove: (id) =>
    request(`/api/swipe/${id}`, {
      method: "DELETE",
    }),
};
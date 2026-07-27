const API_URL = import.meta.env.VITE_API_URL || "";

async function request(url, options = {}) {
  const res = await fetch(`${API_URL}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = res.status;
    error.code = data.code;
    throw error;
  }

  return data;
}

export const api = {
  config: () => request("/api/swipe/config"),

  today: () => request("/api/swipe/today"),

  swipeIn: () =>
    request("/api/swipe/in", {
      method: "POST",
    }),

  swipeOut: (confirmShort = false) =>
    request("/api/swipe/out", {
      method: "POST",
      body: JSON.stringify({ confirmShort }),
    }),

  endDay: () =>
    request("/api/swipe/end-day", {
      method: "POST",
    }),

  history: () => request("/api/history"),

  day: (date) => request(`/api/history/${date}`),

  edit: (id, timestamp) =>
    request(`/api/swipe/${id}`, {
      method: "PUT",
      body: JSON.stringify({ timestamp }),
    }),

  remove: (id) =>
    request(`/api/swipe/${id}`, {
      method: "DELETE",
    }),
};
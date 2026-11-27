import auth from "../lib/auth-helper.js";

// One place that talks to the Express backend.
// Success: returns the parsed JSON. Failure: returns { error: "message" }.
export async function apiFetch(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const session = auth.isAuthenticated();
  if (session && session.token) headers.Authorization = `Bearer ${session.token}`;

  try {
    const response = await fetch(path, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && session) {
      window.dispatchEvent(new Event("auth-expired"));
      return { error: "Your session has expired. Please sign in again." };
    }
    if (!response.ok) return { error: data.error || `Request failed (${response.status})` };
    return data;
  } catch {
    return { error: "Cannot reach the server. Make sure the backend is running." };
  }
}

// Create / Read / Update / Delete helpers for one REST collection, e.g. /api/projects.
export function makeCrudApi(basePath) {
  return {
    list: () => apiFetch(basePath),
    read: (id) => apiFetch(`${basePath}/${id}`),
    create: (item) => apiFetch(basePath, { method: "POST", body: item }),
    update: (id, item) => apiFetch(`${basePath}/${id}`, { method: "PUT", body: item }),
    remove: (id) => apiFetch(`${basePath}/${id}`, { method: "DELETE" }),
  };
}

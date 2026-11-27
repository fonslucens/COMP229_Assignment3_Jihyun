import { apiFetch } from "./api-fetch.js";

// POST /api/users  (Sign Up). The server always gives new accounts the 'user' role.
export const createUser = (user) => apiFetch("/api/users", { method: "POST", body: user });

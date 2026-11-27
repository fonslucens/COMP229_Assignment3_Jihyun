import { apiFetch } from "./api-fetch.js";

// POST /auth/signin  -> { token, user: { _id, name, email, role } }
export const signin = (credentials) => apiFetch("/auth/signin", { method: "POST", body: credentials });

// GET /auth/signout  -> clears the auth cookie on the server
export const signout = () => apiFetch("/auth/signout");

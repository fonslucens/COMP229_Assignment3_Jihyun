// Week 9/10 pattern: keep the signed-in user's JWT in sessionStorage.
const KEY = "jwt";

// True when the JWT's "exp" time (seconds) has passed. The server signs tokens for 1 hour.
export function isTokenExpired(token, now = Date.now()) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 <= now;
  } catch {
    return false; // not a readable JWT: let the server decide
  }
}

const auth = {
  // Returns { token, user: { _id, name, email, role } } or false.
  isAuthenticated() {
    if (typeof window === "undefined") return false;
    try {
      const saved = sessionStorage.getItem(KEY);
      if (!saved) return false;
      const session = JSON.parse(saved);
      // An expired login is removed right away, so the menu never shows admin links
      // that would only fail with 401 errors.
      if (session && session.token && isTokenExpired(session.token)) {
        sessionStorage.removeItem(KEY);
        return false;
      }
      return session;
    } catch {
      return false;
    }
  },
  authenticate(jwt, cb) {
    sessionStorage.setItem(KEY, JSON.stringify(jwt));
    if (cb) cb();
  },
  clearJWT(cb) {
    sessionStorage.removeItem(KEY);
    if (cb) cb();
  },
  isAdmin() {
    const jwt = auth.isAuthenticated();
    return Boolean(jwt && jwt.user && jwt.user.role === "admin");
  },
};

export default auth;

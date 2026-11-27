// Week 9/10 pattern: keep the signed-in user's JWT in sessionStorage.
const KEY = "jwt";

const auth = {
  // Returns { token, user: { _id, name, email, role } } or false.
  isAuthenticated() {
    if (typeof window === "undefined") return false;
    try {
      const saved = sessionStorage.getItem(KEY);
      return saved ? JSON.parse(saved) : false;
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

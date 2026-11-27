import { makeCrudApi } from "./api-fetch.js";

// /api/projects - Projects (read: everyone, write: admin)
export default makeCrudApi("/api/projects");

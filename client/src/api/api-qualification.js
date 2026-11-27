import { makeCrudApi } from "./api-fetch.js";

// /api/qualifications - Education & Qualifications (read: everyone, write: admin)
export default makeCrudApi("/api/qualifications");

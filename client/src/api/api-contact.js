import { makeCrudApi } from "./api-fetch.js";

// /api/contacts - Contact messages (create: everyone, read/update/delete: admin)
export default makeCrudApi("/api/contacts");

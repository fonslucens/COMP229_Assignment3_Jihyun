import fs from 'node:fs';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

// Additional setup helper: find root .env even when starting from client/.
const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (fs.existsSync(envPath)) loadEnvFile(envPath);

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  // Local: only this computer (127.0.0.1). Cloud (Render or NODE_ENV=production): listen on all
  // network interfaces (0.0.0.0) so the hosting platform can reach the server.
  host: process.env.HOST || (process.env.RENDER || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Portfolio',
  jwtSecret: process.env.JWT_SECRET,
  allowBulkDelete: process.env.ALLOW_BULK_DELETE === 'true'
};

export default config;

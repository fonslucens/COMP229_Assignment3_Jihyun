import express from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import compress from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import contactRoutes from './routes/contact.routes.js';
import projectRoutes from './routes/project.routes.js';
import qualificationRoutes from './routes/qualification.routes.js';
import userRoutes from './routes/user.routes.js';
import authRoutes from './routes/auth.routes.js';
import fs from 'node:fs';
import path from 'node:path';

// Built React app (client/dist), created by: cd client && npm run build
const CLIENT_DIST = path.join(process.cwd(), 'client', 'dist');
const hasClientBuild = fs.existsSync(path.join(CLIENT_DIST, 'index.html'));

const app = express();
// Register parsers/security middleware BEFORE routes (course ordering correction).
app.use(bodyParser.json({ limit: '100kb' }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compress());
app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));

if (hasClientBuild) app.use(express.static(CLIENT_DIST));
else app.get('/', (req, res) => res.json({ message: 'Welcome to My Portfolio application.' }));
app.use('/', contactRoutes);
app.use('/', projectRoutes);
app.use('/', qualificationRoutes);
app.use('/', userRoutes);
app.use('/', authRoutes);

// React page routes (/education, /signin ...) return index.html so a refresh works.
if (hasClientBuild) {
  app.get(/^(?!\/(api|auth)\/).*/, (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
}

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') return res.status(401).json({ error: 'A valid Bearer token is required' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON request body' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large' });
  // Do not log connection strings, passwords or raw request bodies.
  console.error('Request failed:', err.name || 'Error');
  return res.status(500).json({ error: 'Server error' });
});

export default app;

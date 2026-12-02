import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AuthRequest, requireAdmin, requireAuth } from './src/middleware/auth.ts';
import {
  createContactMessage,
  createProject,
  createSkill,
  deleteContactMessage,
  deleteProject,
  deleteSkill,
  getProjectsByCategory,
  getPublicPortfolio,
  listContactMessages,
  setMessageReadStatus,
  updateProfile,
  updateProject,
  updateSkill,
} from './src/db/portfolio.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function isSafeUrl(value: string, allowRelative = false): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (allowRelative && trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parsePositiveId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

// Public portfolio endpoints
app.get('/api/portfolio', async (_req, res) => {
  try {
    const data = await getPublicPortfolio();
    res.json(data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to load portfolio';
    res.status(500).json({ error: message });
  }
});

app.get('/api/projects', async (req, res) => {
  try {
    const category =
      typeof req.query.category === 'string' ? req.query.category : undefined;
    const rows = await getProjectsByCategory(category);
    res.json(rows);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to load projects';
    res.status(500).json({ error: message });
  }
});

app.post('/api/messages', async (req, res) => {
  const senderName = cleanText(req.body?.senderName, 120);
  const senderEmail = cleanText(req.body?.senderEmail, 160);
  const subject = cleanText(req.body?.subject, 180);
  const messageBody = cleanText(req.body?.messageBody, 4000);

  if (!senderName || !senderEmail || !subject || !messageBody) {
    return res
      .status(400)
      .json({ error: 'All contact form fields are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(senderEmail)) {
    return res
      .status(400)
      .json({ error: 'Please provide a valid email address.' });
  }

  try {
    const saved = await createContactMessage({
      senderName,
      senderEmail,
      subject,
      messageBody,
    });
    res.status(201).json({
      id: saved.id,
      createdAt: saved.createdAt,
      message: 'Inquiry received.',
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to submit inquiry';
    res.status(500).json({ error: message });
  }
});

// Authenticated user identity check
app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({
    uid: req.dbUser?.uid,
    email: req.dbUser?.email,
    role: req.dbUser?.role,
  });
});

// Admin portfolio management routes
app.put('/api/profile', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const fullName = cleanText(req.body?.fullName, 120);
  const headline = cleanText(req.body?.headline, 180);
  const bio = cleanText(req.body?.bio, 1200);
  const location = cleanText(req.body?.location, 120);
  const availability = cleanText(req.body?.availability, 200);
  const email = cleanText(req.body?.email, 160);
  const githubUrl = cleanText(req.body?.githubUrl, 300);
  const linkedinUrl = cleanText(req.body?.linkedinUrl, 300);
  const openSourceStars = cleanText(req.body?.openSourceStars, 24) || '1.8k';
  const yearsExperience = Math.min(
    60,
    Math.max(0, Number(req.body?.yearsExperience) || 0)
  );
  const projectsShipped = Math.min(
    1000,
    Math.max(0, Number(req.body?.projectsShipped) || 0)
  );

  if (!fullName || !headline || !bio || !email) {
    return res
      .status(400)
      .json({ error: 'Name, headline, bio, and email are required.' });
  }

  if (!isSafeUrl(githubUrl) || !isSafeUrl(linkedinUrl)) {
    return res
      .status(400)
      .json({ error: 'Social links must be valid http or https URLs.' });
  }

  try {
    const updated = await updateProfile({
      fullName,
      headline,
      bio,
      location,
      availability,
      email,
      githubUrl,
      linkedinUrl,
      yearsExperience,
      projectsShipped,
      openSourceStars,
    });
    res.json(updated);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to update profile';
    res.status(500).json({ error: message });
  }
});

app.post('/api/projects', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const title = cleanText(req.body?.title, 140);
  const category = cleanText(req.body?.category, 60);
  const year = cleanText(req.body?.year, 16);
  const clientOrRole = cleanText(req.body?.clientOrRole, 120);
  const summary = cleanText(req.body?.summary, 800);
  const architectureNotes = cleanText(req.body?.architectureNotes, 2000);
  const impactMetric = cleanText(req.body?.impactMetric, 160);
  const imageUrl = cleanText(req.body?.imageUrl, 400);
  const liveUrl = cleanText(req.body?.liveUrl, 300);
  const repoUrl = cleanText(req.body?.repoUrl, 300);
  const featured = Boolean(req.body?.featured);

  const rawStack = Array.isArray(req.body?.techStack)
    ? req.body.techStack
    : typeof req.body?.techStack === 'string'
      ? req.body.techStack.split(',')
      : [];
  const techStack: string[] = rawStack
    .map((item: unknown) => cleanText(item, 40))
    .filter(Boolean)
    .slice(0, 12);

  if (!title || !category || !year || !summary) {
    return res.status(400).json({
      error: 'Title, category, year, and summary are required.',
    });
  }

  if (
    !isSafeUrl(imageUrl, true) ||
    !isSafeUrl(liveUrl) ||
    !isSafeUrl(repoUrl)
  ) {
    return res.status(400).json({
      error: 'Project URLs must use http, https, or a local asset path.',
    });
  }

  try {
    const created = await createProject({
      title,
      category,
      year,
      clientOrRole: clientOrRole || 'Lead Engineer',
      summary,
      architectureNotes: architectureNotes || summary,
      impactMetric: impactMetric || 'Production deployment',
      techStack,
      imageUrl,
      liveUrl,
      repoUrl,
      featured,
      ownerId: req.dbUser?.id,
    });
    res.status(201).json(created);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to create project';
    res.status(500).json({ error: message });
  }
});

app.put('/api/projects/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  const title = cleanText(req.body?.title, 140);
  const category = cleanText(req.body?.category, 60);
  const year = cleanText(req.body?.year, 16);
  const clientOrRole = cleanText(req.body?.clientOrRole, 120);
  const summary = cleanText(req.body?.summary, 800);
  const architectureNotes = cleanText(req.body?.architectureNotes, 2000);
  const impactMetric = cleanText(req.body?.impactMetric, 160);
  const imageUrl = cleanText(req.body?.imageUrl, 400);
  const liveUrl = cleanText(req.body?.liveUrl, 300);
  const repoUrl = cleanText(req.body?.repoUrl, 300);
  const featured = Boolean(req.body?.featured);

  const rawStack = Array.isArray(req.body?.techStack)
    ? req.body.techStack
    : typeof req.body?.techStack === 'string'
      ? req.body.techStack.split(',')
      : [];
  const techStack: string[] = rawStack
    .map((item: unknown) => cleanText(item, 40))
    .filter(Boolean)
    .slice(0, 12);

  if (!title || !category || !year || !summary) {
    return res.status(400).json({
      error: 'Title, category, year, and summary are required.',
    });
  }

  if (
    !isSafeUrl(imageUrl, true) ||
    !isSafeUrl(liveUrl) ||
    !isSafeUrl(repoUrl)
  ) {
    return res.status(400).json({
      error: 'Project URLs must use http, https, or a local asset path.',
    });
  }

  try {
    const updated = await updateProject(id, {
      title,
      category,
      year,
      clientOrRole: clientOrRole || 'Lead Engineer',
      summary,
      architectureNotes: architectureNotes || summary,
      impactMetric: impactMetric || 'Production deployment',
      techStack,
      imageUrl,
      liveUrl,
      repoUrl,
      featured,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.json(updated);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to update project';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/projects/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  try {
    const deleted = await deleteProject(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.json({ deletedId: deleted.id });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete project';
    res.status(500).json({ error: message });
  }
});

app.post('/api/skills', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const name = cleanText(req.body?.name, 100);
  const category = cleanText(req.body?.category, 60);
  const highlight = cleanText(req.body?.highlight, 200);
  const proficiency = Math.min(
    100,
    Math.max(1, Math.round(Number(req.body?.proficiency) || 80))
  );
  const yearsUsed = Math.min(
    40,
    Math.max(1, Math.round(Number(req.body?.yearsUsed) || 1))
  );

  if (!name || !category) {
    return res
      .status(400)
      .json({ error: 'Skill name and category are required.' });
  }

  try {
    const created = await createSkill({
      name,
      category,
      proficiency,
      yearsUsed,
      highlight,
    });
    res.status(201).json(created);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to create skill';
    res.status(500).json({ error: message });
  }
});

app.put('/api/skills/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid skill ID.' });
  }

  const name = cleanText(req.body?.name, 100);
  const category = cleanText(req.body?.category, 60);
  const highlight = cleanText(req.body?.highlight, 200);
  const proficiency = Math.min(
    100,
    Math.max(1, Math.round(Number(req.body?.proficiency) || 80))
  );
  const yearsUsed = Math.min(
    40,
    Math.max(1, Math.round(Number(req.body?.yearsUsed) || 1))
  );

  if (!name || !category) {
    return res
      .status(400)
      .json({ error: 'Skill name and category are required.' });
  }

  try {
    const updated = await updateSkill(id, {
      name,
      category,
      proficiency,
      yearsUsed,
      highlight,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Skill not found.' });
    }
    res.json(updated);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to update skill';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/skills/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid skill ID.' });
  }

  try {
    const deleted = await deleteSkill(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Skill not found.' });
    }
    res.json({ deletedId: deleted.id });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete skill';
    res.status(500).json({ error: message });
  }
});

app.get('/api/messages', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await listContactMessages();
    res.json(rows);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to load messages';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/messages/:id/read', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  try {
    const updated = await setMessageReadStatus(id, Boolean(req.body?.isRead));
    if (!updated) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    res.json(updated);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to update message';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/messages/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  try {
    const deleted = await deleteContactMessage(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    res.json({ deletedId: deleted.id });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete message';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const isDev =
    process.env.VITE_DEV === 'true' ||
    (process.env.NODE_ENV !== 'production' && !fs.existsSync(distDir));

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

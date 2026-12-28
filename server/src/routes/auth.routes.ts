import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb, mapUserRow } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { hashPassword, signToken, verifyPassword } from '../services/auth.service.js';

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  title: z.string().min(2).max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  title: z.string().min(2).max(80).optional(),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(128),
});

const AVATAR_COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#0ea5e9', '#8b5cf6', '#10b981'];

authRouter.post('/register', (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const db = getDb();
    const email = data.email.toLowerCase().trim();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists');
    }
    const id = `u-${crypto.randomUUID().slice(0, 8)}`;
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, title, avatar_color, created_at)
      VALUES (?, ?, ?, ?, 'member', ?, ?, ?)
    `).run(id, data.name.trim(), email, hashPassword(data.password), data.title?.trim() ?? 'Engineer', color, now);

    // Automatically add new user to existing projects for smooth onboarding
    const projects = db.prepare('SELECT id FROM projects').all();
    const addMember = db.prepare('INSERT OR IGNORE INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, ?)');
    for (const p of projects) {
      addMember.run(String(p.id), id, now);
    }

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id)!;
    const user = mapUserRow(row);
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const db = getDb();
    const email = data.email.toLowerCase().trim();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !verifyPassword(data.password, String(row.password_hash))) {
      throw new HttpError(401, 'Invalid email or password');
    }
    const user = mapUserRow(row);
    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, (req, res, next) => {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId);
    if (!row) throw new HttpError(404, 'User not found');
    res.json({ user: mapUserRow(row) });
  } catch (err) {
    next(err);
  }
});

authRouter.patch('/me', requireAuth, (req, res, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);
    const db = getDb();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId);
    if (!row) throw new HttpError(404, 'User not found');

    db.prepare(`
      UPDATE users SET name = ?, title = ?, avatar_color = ? WHERE id = ?
    `).run(
      data.name?.trim() ?? String(row.name),
      data.title?.trim() ?? String(row.title),
      data.avatarColor ?? String(row.avatar_color),
      req.user!.userId,
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId)!;
    res.json({ user: mapUserRow(updated) });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/change-password', requireAuth, (req, res, next) => {
  try {
    const data = changePasswordSchema.parse(req.body);
    const db = getDb();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId);
    if (!row) throw new HttpError(404, 'User not found');
    if (!verifyPassword(data.currentPassword, String(row.password_hash))) {
      throw new HttpError(400, 'Current password is incorrect');
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(data.newPassword),
      req.user!.userId,
    );
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

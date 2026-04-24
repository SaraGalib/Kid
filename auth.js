// backend/src/routes/auth.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../services/database.js';
import { awardDailyLogin } from '../services/leaderboard.js';

const router = Router();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// POST /api/auth/kid/login — username + 4-digit PIN
router.post('/kid/login', async (req, res) => {
  const { username, pin } = req.body;
  if (!username || !pin) return res.status(400).json({ error: 'MISSING_FIELDS' });

  const { rows } = await query(
    'SELECT * FROM kid_accounts WHERE username = $1 AND is_deleted = FALSE',
    [username.toLowerCase()]
  );
  const kid = rows[0];
  if (!kid) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const valid = await bcrypt.compare(String(pin), kid.pin_hash);
  if (!valid) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  // Update last active
  await query('UPDATE kid_accounts SET last_active_at = NOW() WHERE id = $1', [kid.id]);

  // Daily login bonus
  await awardDailyLogin(kid.id);

  const token = signToken({ sub: kid.id, name: kid.display_name, characterId: kid.character_id, role: 'kid' });

  res.json({
    token,
    kid: {
      id: kid.id,
      username: kid.username,
      displayName: kid.display_name,
      age: kid.age,
      characterId: kid.character_id,
      plan: kid.plan,
      totalPoints: kid.total_points,
    }
  });
});

// POST /api/auth/parent/signup
router.post('/parent/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'MISSING_FIELDS' });
  if (password.length < 8) return res.status(400).json({ error: 'PASSWORD_TOO_SHORT' });

  const existing = await query('SELECT id FROM parents WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows.length) return res.status(400).json({ error: 'EMAIL_TAKEN' });

  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await query(
    'INSERT INTO parents (name, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
    [name, email.toLowerCase(), passwordHash]
  );
  const parent = rows[0];
  const token = signToken({ sub: parent.id, name: parent.name, role: 'parent' });
  res.status(201).json({ token, parent: { id: parent.id, name: parent.name, email: parent.email, plan: parent.plan } });
});

// POST /api/auth/parent/login
router.post('/parent/login', async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await query('SELECT * FROM parents WHERE email = $1', [email?.toLowerCase()]);
  const parent = rows[0];
  if (!parent) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const valid = await bcrypt.compare(password, parent.password_hash);
  if (!valid) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const token = signToken({ sub: parent.id, name: parent.name, role: 'parent' });
  res.json({ token, parent: { id: parent.id, name: parent.name, email: parent.email, plan: parent.plan } });
});

export default router;

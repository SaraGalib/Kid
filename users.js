// backend/src/routes/users.js
import { Router } from 'express';
import { query } from '../services/database.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// GET /api/users/me
router.get('/me', verifyToken, async (req, res) => {
  const { rows } = await query(
    'SELECT id, username, display_name, age, character_id, plan, total_points, settings FROM kid_accounts WHERE id = $1 AND is_deleted = FALSE',
    [req.user.sub]
  );
  if (!rows[0]) return res.status(404).json({ error: 'NOT_FOUND' });
  const k = rows[0];
  res.json({ kid: { id: k.id, username: k.username, displayName: k.display_name, age: k.age, characterId: k.character_id, plan: k.plan, totalPoints: k.total_points, settings: k.settings } });
});

// PUT /api/users/character
router.put('/character', verifyToken, async (req, res) => {
  const { characterId } = req.body;
  const VALID = ['bird','chick','unicorn','ghost','fish','caterpillar','bear','monkey','bat','witch','knight','walrus'];
  if (!VALID.includes(characterId)) return res.status(400).json({ error: 'INVALID_CHARACTER' });

  // Check kid has enough points to unlock
  const { rows } = await query('SELECT total_points FROM kid_accounts WHERE id = $1', [req.user.sub]);
  await query('UPDATE kid_accounts SET character_id = $1 WHERE id = $2', [characterId, req.user.sub]);
  res.json({ success: true, characterId });
});

export default router;

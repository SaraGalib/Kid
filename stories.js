// backend/src/routes/stories.js
import { Router } from 'express';
import { query } from '../services/database.js';
import { updateLeaderboard, calculateStoryRankScore } from '../services/leaderboard.js';
import { Community } from '../models/Community.js';

const router = Router();

// POST /api/stories — post a story to a community
router.post('/', async (req, res) => {
  const { communityId, title, content, imageUrl } = req.body;
  if (!communityId || !title || !content) return res.status(400).json({ error: 'MISSING_FIELDS' });
  if (title.length > 80) return res.status(400).json({ error: 'TITLE_TOO_LONG' });
  if (content.length > 2000) return res.status(400).json({ error: 'CONTENT_TOO_LONG' });

  const isMember = await Community.isMember(communityId, req.user.sub);
  if (!isMember) return res.status(403).json({ error: 'NOT_MEMBER' });

  const { rows } = await query(
    'INSERT INTO stories (community_id, author_id, title, content, image_url) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [communityId, req.user.sub, title, content, imageUrl || null]
  );
  const story = rows[0];

  await updateLeaderboard(req.user.sub, communityId, 'STORY_POSTED', 50);
  res.status(201).json({ story });
});

// GET /api/stories/:communityId — get ranked stories
router.get('/:communityId', async (req, res) => {
  const isMember = await Community.isMember(req.params.communityId, req.user.sub);
  if (!isMember) return res.status(403).json({ error: 'NOT_MEMBER' });

  const { rows } = await query(
    `SELECT s.*, k.display_name as author_name, k.character_id
     FROM stories s JOIN kid_accounts k ON s.author_id = k.id
     WHERE s.community_id = $1 AND s.is_deleted = FALSE
     ORDER BY s.rank_score DESC, s.created_at DESC LIMIT 20`,
    [req.params.communityId]
  );
  res.json({ stories: rows });
});

// POST /api/stories/:id/like
router.post('/:id/like', async (req, res) => {
  try {
    await query('INSERT INTO story_likes (story_id, kid_id) VALUES ($1,$2)', [req.params.id, req.user.sub]);
    const { rows } = await query('UPDATE stories SET likes = likes + 1 WHERE id = $1 RETURNING likes, created_at, comment_count', [req.params.id]);
    const story = rows[0];
    const rankScore = calculateStoryRankScore(story.likes, story.comment_count, story.created_at);
    await query('UPDATE stories SET rank_score = $1 WHERE id = $2', [rankScore, req.params.id]);
    await updateLeaderboard(req.user.sub, null, 'REACTION_RECEIVED', 10);
    res.json({ likes: story.likes });
  } catch {
    res.status(400).json({ error: 'ALREADY_LIKED' });
  }
});

export default router;

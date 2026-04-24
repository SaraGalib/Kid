// backend/src/models/Message.js
import { query } from '../services/database.js';

export const Message = {

  async create({ communityId, senderId, content, type = 'text', characterId }) {
    const { rows } = await query(
      `INSERT INTO messages (community_id, sender_id, content, type, character_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [communityId, senderId, content, type, characterId || null]
    );
    return rows[0];
  },

  async getHistory(communityId, limit = 50) {
    const { rows } = await query(
      `SELECT m.id, m.content, m.type, m.character_id, m.created_at,
              k.id AS sender_id, k.display_name AS username
       FROM messages m
       JOIN kid_accounts k ON k.id = m.sender_id
       WHERE m.community_id = $1 AND m.is_deleted = FALSE
       ORDER BY m.created_at DESC LIMIT $2`,
      [communityId, limit]
    );
    return rows.reverse().map(r => ({
      id: r.id,
      content: r.content,
      type: r.type,
      characterId: r.character_id,
      timestamp: r.created_at,
      senderId: r.sender_id,
      username: r.username,
    }));
  },

  async countByUser(kidId, period = '24h') {
    const interval = period === '24h' ? '1 day' : '7 days';
    const { rows } = await query(
      `SELECT COUNT(*) FROM messages
       WHERE sender_id = $1 AND created_at > NOW() - INTERVAL '${interval}'`,
      [kidId]
    );
    return parseInt(rows[0].count);
  },

  async getActivityLog(kidId, period) {
    const interval = period === '7d' ? '7 days' : '30 days';
    const { rows } = await query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS count
       FROM messages WHERE sender_id = $1
       AND created_at > NOW() - INTERVAL '${interval}'
       GROUP BY DATE(created_at) ORDER BY date`,
      [kidId]
    );
    return rows;
  },
};

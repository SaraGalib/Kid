// backend/src/models/Community.js
import { query } from '../services/database.js';
import { getCommunityLeaderboard } from '../services/leaderboard.js';
import { v4 as uuid } from 'uuid';

export const Community = {

  async findById(id) {
    const { rows } = await query('SELECT * FROM communities WHERE id = $1 AND is_deleted = FALSE', [id]);
    return rows[0] || null;
  },

  async findByMember(kidId) {
    const { rows } = await query(
      `SELECT c.*, cm.role, cm.points,
        (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) AS member_count,
        (SELECT COUNT(*) FROM messages WHERE community_id = c.id AND created_at > NOW() - INTERVAL '1 day' AND sender_id != $1) AS unread_count
       FROM communities c
       JOIN community_members cm ON cm.community_id = c.id
       WHERE cm.kid_id = $1 AND c.is_deleted = FALSE
       ORDER BY c.created_at DESC`,
      [kidId]
    );
    return rows;
  },

  async create({ name, type, typeConfig, description, isPrivate, ownerId }) {
    const { rows } = await query(
      `INSERT INTO communities (name, type, type_config, description, is_private, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, type, JSON.stringify(typeConfig), description || null, isPrivate, ownerId]
    );
    return rows[0];
  },

  async addMember(communityId, kidId, role = 'member') {
    await query(
      `INSERT INTO community_members (community_id, kid_id, role)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [communityId, kidId, role]
    );
    await query(
      'UPDATE communities SET member_count = member_count + 1 WHERE id = $1',
      [communityId]
    );
  },

  async isMember(communityId, kidId) {
    const { rows } = await query(
      'SELECT 1 FROM community_members WHERE community_id = $1 AND kid_id = $2',
      [communityId, kidId]
    );
    return rows.length > 0;
  },

  async isOwner(communityId, kidId) {
    const { rows } = await query(
      'SELECT 1 FROM communities WHERE id = $1 AND owner_id = $2',
      [communityId, kidId]
    );
    return rows.length > 0;
  },

  async isAdmin(communityId, kidId) {
    const { rows } = await query(
      `SELECT 1 FROM community_members
       WHERE community_id = $1 AND kid_id = $2 AND role IN ('owner','admin')`,
      [communityId, kidId]
    );
    return rows.length > 0;
  },

  async getMemberCount(communityId) {
    const { rows } = await query(
      'SELECT COUNT(*) FROM community_members WHERE community_id = $1',
      [communityId]
    );
    return parseInt(rows[0].count);
  },

  async getMembers(communityId) {
    const { rows } = await query(
      `SELECT k.id, k.display_name, k.character_id, k.username, cm.role, cm.points
       FROM kid_accounts k
       JOIN community_members cm ON cm.kid_id = k.id
       WHERE cm.community_id = $1 AND k.is_deleted = FALSE
       ORDER BY cm.points DESC`,
      [communityId]
    );
    return rows.map(r => ({
      id: r.id,
      displayName: r.display_name,
      characterId: r.character_id,
      username: r.username,
      role: r.role,
      points: r.points,
      isOnline: false, // populated from Redis presence in the route
    }));
  },

  async countOwned(kidId) {
    const { rows } = await query(
      'SELECT COUNT(*) FROM communities WHERE owner_id = $1 AND is_deleted = FALSE',
      [kidId]
    );
    return parseInt(rows[0].count);
  },

  async generateInviteCode(communityId, createdBy) {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await query(
      `INSERT INTO invite_codes (code, community_id, created_by, expires_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (code) DO UPDATE SET expires_at = EXCLUDED.expires_at`,
      [code, communityId, createdBy, expiresAt]
    );
    return { code, expiresAt };
  },

  async findByInviteCode(code) {
    const { rows } = await query(
      `SELECT c.* FROM communities c
       JOIN invite_codes ic ON ic.community_id = c.id
       WHERE ic.code = $1 AND ic.expires_at > NOW() AND ic.uses < ic.max_uses`,
      [code]
    );
    if (rows[0]) {
      await query('UPDATE invite_codes SET uses = uses + 1 WHERE code = $1', [code]);
    }
    return rows[0] || null;
  },

  async getLeaderboard(communityId) {
    return getCommunityLeaderboard(communityId, 10);
  },

  async getActivityLog(kidId, period) {
    const interval = period === '7d' ? '7 days' : period === '30d' ? '30 days' : '1 day';
    const { rows } = await query(
      `SELECT c.name, c.type, cm.points, cm.joined_at
       FROM community_members cm
       JOIN communities c ON c.id = cm.community_id
       WHERE cm.kid_id = $1 AND cm.joined_at > NOW() - INTERVAL '${interval}'`,
      [kidId]
    );
    return rows;
  },
};

// backend/src/models/KidAccount.js
import { query } from '../services/database.js';
import bcrypt from 'bcryptjs';

export const KidAccount = {

  async create({ parentId, name, age, username, pin, plan, settings }) {
    const pinHash = await bcrypt.hash(String(pin), 10);
    const { rows } = await query(
      `INSERT INTO kid_accounts (parent_id, display_name, age, username, pin_hash, plan, settings)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [parentId, name, age, username.toLowerCase(), pinHash, plan, JSON.stringify(settings)]
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await query(
      'SELECT * FROM kid_accounts WHERE id = $1 AND is_deleted = FALSE', [id]
    );
    return rows[0] || null;
  },

  async findPublicById(id) {
    const { rows } = await query(
      'SELECT id, display_name, character_id FROM kid_accounts WHERE id = $1', [id]
    );
    const k = rows[0];
    if (!k) return null;
    return { id: k.id, displayName: k.display_name, characterId: k.character_id };
  },

  async findByParent(parentId) {
    const { rows } = await query(
      `SELECT id, display_name, age, username, character_id, plan, total_points, settings, last_active_at
       FROM kid_accounts WHERE parent_id = $1 AND is_deleted = FALSE ORDER BY created_at`,
      [parentId]
    );
    return rows.map(k => ({
      id: k.id, displayName: k.display_name, age: k.age,
      username: k.username, characterId: k.character_id,
      plan: k.plan, totalPoints: k.total_points,
      settings: k.settings, lastActive: k.last_active_at,
    }));
  },

  async findByIdAndParent(kidId, parentId) {
    const { rows } = await query(
      'SELECT * FROM kid_accounts WHERE id = $1 AND parent_id = $2 AND is_deleted = FALSE',
      [kidId, parentId]
    );
    return rows[0] || null;
  },

  async countByParent(parentId) {
    const { rows } = await query(
      'SELECT COUNT(*) FROM kid_accounts WHERE parent_id = $1 AND is_deleted = FALSE', [parentId]
    );
    return parseInt(rows[0].count);
  },

  async updateSettings(kidId, settings) {
    await query(
      `UPDATE kid_accounts SET settings = settings || $1 WHERE id = $2`,
      [JSON.stringify(settings), kidId]
    );
  },

  async updatePlanForParent(parentId, plan) {
    await query(
      'UPDATE kid_accounts SET plan = $1 WHERE parent_id = $2', [plan, parentId]
    );
  },

  async addPoints(kidId, points) {
    await query(
      'UPDATE kid_accounts SET total_points = total_points + $1 WHERE id = $2', [points, kidId]
    );
  },

  async getTotalPoints(kidId) {
    const { rows } = await query(
      'SELECT total_points FROM kid_accounts WHERE id = $1', [kidId]
    );
    return rows[0]?.total_points || 0;
  },

  async getLastActive(kidId) {
    const { rows } = await query(
      'SELECT last_active_at FROM kid_accounts WHERE id = $1', [kidId]
    );
    return rows[0]?.last_active_at || null;
  },

  async getCommunities(kidId) {
    const { rows } = await query(
      'SELECT community_id FROM community_members WHERE kid_id = $1', [kidId]
    );
    return rows.map(r => r.community_id);
  },

  async getScreenTime(kidId, period) {
    const interval = period === '7d' ? '7 days' : '30 days';
    const { rows } = await query(
      `SELECT DATE(started_at) AS date,
              SUM(duration_sec) / 60 AS minutes
       FROM screen_time_sessions
       WHERE kid_id = $1 AND started_at > NOW() - INTERVAL '${interval}'
       GROUP BY DATE(started_at) ORDER BY date`,
      [kidId]
    );
    return rows;
  },

  async getPointsHistory(kidId, period) {
    // Returns total points from leaderboard entries
    return [];
  },

  async getPlanForParent(kidId) {
    const { rows } = await query(
      'SELECT plan FROM kid_accounts WHERE id = $1', [kidId]
    );
    return rows[0]?.plan || 'free';
  },

  async softDelete(kidId) {
    await query(
      'UPDATE kid_accounts SET is_deleted = TRUE WHERE id = $1', [kidId]
    );
  },
};

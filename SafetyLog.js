// backend/src/models/SafetyLog.js
import { query } from '../services/database.js';

export const SafetyLog = {

  async create({ kidId, eventType, contentPreview, severity = 'medium' }) {
    await query(
      `INSERT INTO safety_events (kid_id, event_type, content_preview, severity)
       VALUES ($1, $2, $3, $4)`,
      [kidId, eventType, contentPreview?.substring(0, 100), severity]
    );
  },

  async getByKid(kidId, period = '30d') {
    const interval = period === '7d' ? '7 days' : '30 days';
    const { rows } = await query(
      `SELECT id, event_type, content_preview, severity, is_read, created_at
       FROM safety_events WHERE kid_id = $1
       AND created_at > NOW() - INTERVAL '${interval}'
       ORDER BY created_at DESC`,
      [kidId]
    );
    return rows;
  },

  async countUnread(kidId) {
    const { rows } = await query(
      'SELECT COUNT(*) FROM safety_events WHERE kid_id = $1 AND is_read = FALSE',
      [kidId]
    );
    return parseInt(rows[0].count);
  },

  async markRead(kidId) {
    await query(
      'UPDATE safety_events SET is_read = TRUE WHERE kid_id = $1 AND is_read = FALSE',
      [kidId]
    );
  },
};

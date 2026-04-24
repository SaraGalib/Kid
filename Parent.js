// backend/src/models/Parent.js
import { query } from '../services/database.js';

export const Parent = {

  async findById(id) {
    const { rows } = await query('SELECT * FROM parents WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const set = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
    await query(`UPDATE parents SET ${set}, updated_at = NOW() WHERE id = $1`, [id, ...values]);
  },

  async updateSubscription(parentId, { plan, status, currentPeriodEnd, stripeSubscriptionId }) {
    await query(
      `UPDATE parents SET plan = $2, plan_status = $3, plan_expires_at = $4,
       stripe_subscription_id = $5, updated_at = NOW() WHERE id = $1`,
      [parentId, plan, status, currentPeriodEnd, stripeSubscriptionId]
    );
  },

  async findByStripeCustomer(customerId) {
    const { rows } = await query(
      'SELECT id FROM parents WHERE stripe_customer_id = $1', [customerId]
    );
    return rows[0]?.id || null;
  },

  async getPlanForKid(kidId) {
    const { rows } = await query(
      `SELECT p.plan FROM parents p
       JOIN kid_accounts k ON k.parent_id = p.id
       WHERE k.id = $1`,
      [kidId]
    );
    return rows[0]?.plan || 'free';
  },
};

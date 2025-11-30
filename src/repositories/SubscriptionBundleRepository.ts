import { SubscriptionBundle } from '../domain/subscriptions/SubscriptionBundle';
import { SubscriptionTier } from '../domain/subscriptions/SubscriptionTier';
import { BillingCycle } from '../domain/subscriptions/BillingCycle';
import { ISubscriptionBundleRepository } from './ISubscriptionBundleRepository';
import db from '../database/connection';

export class SubscriptionBundleRepository implements ISubscriptionBundleRepository {
  async findById(id: number): Promise<SubscriptionBundle | null> {
    const result = await db.query('SELECT * FROM subscription_bundles WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    const bundle = await this.mapToEntity(result.rows[0]);
    const usage = await this.getBundleUsage(id);
    bundle.setMessagesUsed(usage);
    return bundle;
  }

  async findByUserId(userId: number): Promise<SubscriptionBundle[]> {
    const result = await db.query('SELECT * FROM subscription_bundles WHERE user_id = $1 ORDER BY created_at DESC', [
      userId,
    ]);
    const bundles = await Promise.all(result.rows.map((row) => this.mapToEntity(row)));
    for (const bundle of bundles) {
      if (bundle.id) {
        const usage = await this.getBundleUsage(bundle.id);
        bundle.setMessagesUsed(usage);
      }
    }
    return bundles;
  }

  async findActiveByUserId(userId: number): Promise<SubscriptionBundle[]> {
    const now = new Date();
    const result = await db.query(
      `SELECT * FROM subscription_bundles 
       WHERE user_id = $1 AND is_active = true 
       AND start_date <= $2 AND end_date >= $2 
       ORDER BY created_at DESC`,
      [userId, now]
    );
    const bundles = await Promise.all(result.rows.map((row) => this.mapToEntity(row)));
    for (const bundle of bundles) {
      if (bundle.id) {
        const usage = await this.getBundleUsage(bundle.id);
        bundle.setMessagesUsed(usage);
      }
    }
    return bundles;
  }

  async findActiveWithQuotaByUserId(userId: number): Promise<SubscriptionBundle[]> {
    const bundles = await this.findActiveByUserId(userId);
    return bundles.filter((bundle) => bundle.hasQuota);
  }

  async create(bundle: SubscriptionBundle): Promise<SubscriptionBundle> {
    const result = await db.query(
      `INSERT INTO subscription_bundles 
       (user_id, tier, billing_cycle, max_messages, price, start_date, end_date, renewal_date, auto_renew, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [
        bundle.userId,
        bundle.tier,
        bundle.billingCycle,
        bundle.maxMessages,
        bundle.price,
        bundle.startDate,
        bundle.endDate,
        bundle.renewalDate,
        bundle.autoRenew,
        bundle.isActive,
      ]
    );
    const created = await this.mapToEntity(result.rows[0]);
    // Initialize bundle usage
    if (created.id) {
      await db.query('INSERT INTO bundle_usage (bundle_id, messages_used) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
        created.id,
        0,
      ]);
    }
    return created;
  }

  async update(bundle: SubscriptionBundle): Promise<SubscriptionBundle> {
    if (!bundle.id) {
      throw new Error('Bundle must have an id to update');
    }
    const result = await db.query(
      `UPDATE subscription_bundles 
       SET tier = $1, billing_cycle = $2, max_messages = $3, price = $4, 
           start_date = $5, end_date = $6, renewal_date = $7, auto_renew = $8, 
           is_active = $9, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $10 
       RETURNING *`,
      [
        bundle.tier,
        bundle.billingCycle,
        bundle.maxMessages,
        bundle.price,
        bundle.startDate,
        bundle.endDate,
        bundle.renewalDate,
        bundle.autoRenew,
        bundle.isActive,
        bundle.id,
      ]
    );
    return this.mapToEntity(result.rows[0]);
  }

  async getBundleUsage(bundleId: number): Promise<number> {
    const result = await db.query('SELECT messages_used FROM bundle_usage WHERE bundle_id = $1', [bundleId]);
    if (result.rows.length === 0) {
      return 0;
    }
    return result.rows[0].messages_used || 0;
  }

  async updateBundleUsage(bundleId: number, messagesUsed: number): Promise<void> {
    await db.query(
      'UPDATE bundle_usage SET messages_used = $1, updated_at = CURRENT_TIMESTAMP WHERE bundle_id = $2',
      [messagesUsed, bundleId]
    );
  }

  private async mapToEntity(row: any): Promise<SubscriptionBundle> {
    return new SubscriptionBundle(
      row.user_id,
      row.tier as SubscriptionTier,
      row.billing_cycle as BillingCycle,
      parseFloat(row.price),
      new Date(row.start_date),
      row.id,
      row.renewal_date ? new Date(row.renewal_date) : null,
      row.auto_renew,
      row.is_active,
      0, // Will be set separately
      row.created_at,
      row.updated_at
    );
  }
}


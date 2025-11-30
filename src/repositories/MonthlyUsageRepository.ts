import { MonthlyUsage } from '../domain/chat/MonthlyUsage';
import { IMonthlyUsageRepository } from './IMonthlyUsageRepository';
import db from '../database/connection';

export class MonthlyUsageRepository implements IMonthlyUsageRepository {
  async findByUserAndMonth(userId: number, year: number, month: number): Promise<MonthlyUsage | null> {
    const result = await db.query(
      'SELECT * FROM monthly_usage WHERE user_id = $1 AND year = $2 AND month = $3',
      [userId, year, month]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapToEntity(result.rows[0]);
  }

  async createOrUpdate(usage: MonthlyUsage): Promise<MonthlyUsage> {
    const existing = await this.findByUserAndMonth(usage.userId, usage.year, usage.month);
    if (existing) {
      const result = await db.query(
        `UPDATE monthly_usage 
         SET free_messages_used = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE user_id = $2 AND year = $3 AND month = $4 
         RETURNING *`,
        [usage.freeMessagesUsed, usage.userId, usage.year, usage.month]
      );
      return this.mapToEntity(result.rows[0]);
    } else {
      const result = await db.query(
        `INSERT INTO monthly_usage (user_id, year, month, free_messages_used) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [usage.userId, usage.year, usage.month, usage.freeMessagesUsed]
      );
      return this.mapToEntity(result.rows[0]);
    }
  }

  async resetMonthlyQuotaForAllUsers(): Promise<void> {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    // Reset all monthly usage records for the current month
    await db.query(
      `UPDATE monthly_usage 
       SET free_messages_used = 0, updated_at = CURRENT_TIMESTAMP 
       WHERE year = $1 AND month = $2`,
      [currentYear, currentMonth]
    );
  }

  private mapToEntity(row: any): MonthlyUsage {
    return new MonthlyUsage(row.user_id, row.year, row.month, row.free_messages_used, row.id, row.created_at, row.updated_at);
  }
}


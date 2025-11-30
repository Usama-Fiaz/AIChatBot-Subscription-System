import { MonthlyUsage } from '../domain/chat/MonthlyUsage';

export interface IMonthlyUsageRepository {
  findByUserAndMonth(userId: number, year: number, month: number): Promise<MonthlyUsage | null>;
  createOrUpdate(usage: MonthlyUsage): Promise<MonthlyUsage>;
  resetMonthlyQuotaForAllUsers(): Promise<void>;
}


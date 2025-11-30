import { IMonthlyUsageRepository } from '../repositories/IMonthlyUsageRepository';

export class QuotaResetService {
  constructor(private monthlyUsageRepository: IMonthlyUsageRepository) {}

  async resetMonthlyQuota(): Promise<void> {
    // This should be called on the 1st of each month (via cron job)
    await this.monthlyUsageRepository.resetMonthlyQuotaForAllUsers();
  }
}


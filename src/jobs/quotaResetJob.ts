import { QuotaResetService } from '../services/QuotaResetService';
import { MonthlyUsageRepository } from '../repositories/MonthlyUsageRepository';

/**
 * Monthly Quota Reset Job
 * This should be scheduled to run on the 1st of each month at midnight
 * Example cron: 0 0 1 * * (runs at 00:00 on the 1st day of every month)
 */
export async function runMonthlyQuotaReset(): Promise<void> {
  try {
    console.log('Starting monthly quota reset job...');
    const monthlyUsageRepository = new MonthlyUsageRepository();
    const quotaResetService = new QuotaResetService(monthlyUsageRepository);
    await quotaResetService.resetMonthlyQuota();
    console.log('Monthly quota reset completed successfully');
  } catch (error) {
    console.error('Error running monthly quota reset job:', error);
    throw error;
  }
}

// If run directly, execute the job
if (require.main === module) {
  runMonthlyQuotaReset()
    .then(() => {
      console.log('Job completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Job failed:', error);
      process.exit(1);
    });
}


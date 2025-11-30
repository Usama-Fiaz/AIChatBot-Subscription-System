import { SubscriptionService } from '../services/SubscriptionService';
import { SubscriptionBundleRepository } from '../repositories/SubscriptionBundleRepository';
import { UserRepository } from '../repositories/UserRepository';
import db from '../database/connection';

/**
 * Subscription Renewal Job
 * This should be scheduled to run daily to check for subscriptions that need renewal
 * Example cron: 0 0 * * * (runs at midnight every day)
 */
export async function runSubscriptionRenewalJob(): Promise<void> {
  try {
    console.log('Starting subscription renewal job...');
    const subscriptionBundleRepository = new SubscriptionBundleRepository();
    const userRepository = new UserRepository();
    const subscriptionService = new SubscriptionService(subscriptionBundleRepository, userRepository);

    // Get all active subscriptions that are due for renewal
    const now = new Date();
    const result = await db.query(
      `SELECT id FROM subscription_bundles 
       WHERE is_active = true 
       AND auto_renew = true 
       AND renewal_date <= $1 
       AND end_date <= $1`,
      [now]
    );

    const bundlesToRenew = result.rows;
    console.log(`Found ${bundlesToRenew.length} subscriptions to renew`);

    for (const bundleRow of bundlesToRenew) {
      try {
        await subscriptionService.renewSubscription(bundleRow.id);
        console.log(`Successfully renewed subscription ${bundleRow.id}`);
      } catch (error) {
        console.error(`Failed to renew subscription ${bundleRow.id}:`, error);
        // Continue with other renewals even if one fails
      }
    }

    console.log('Subscription renewal job completed');
  } catch (error) {
    console.error('Error running subscription renewal job:', error);
    throw error;
  }
}

// If run directly, execute the job
if (require.main === module) {
  runSubscriptionRenewalJob()
    .then(() => {
      console.log('Job completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Job failed:', error);
      process.exit(1);
    });
}


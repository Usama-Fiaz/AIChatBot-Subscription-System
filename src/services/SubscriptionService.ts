import { SubscriptionBundle } from '../domain/subscriptions/SubscriptionBundle';
import { SubscriptionTier } from '../domain/subscriptions/SubscriptionTier';
import { BillingCycle } from '../domain/subscriptions/BillingCycle';
import { ISubscriptionBundleRepository } from '../repositories/ISubscriptionBundleRepository';
import { IUserRepository } from '../repositories/IUserRepository';

export class SubscriptionService {
  constructor(
    private subscriptionBundleRepository: ISubscriptionBundleRepository,
    private userRepository: IUserRepository
  ) {}

  async createSubscription(
    userId: number,
    tier: SubscriptionTier,
    billingCycle: BillingCycle,
    price: number,
    autoRenew: boolean = true
  ): Promise<SubscriptionBundle> {
    // Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const startDate = new Date();
    const bundle = new SubscriptionBundle(userId, tier, billingCycle, price, startDate, null, null, autoRenew);

    return await this.subscriptionBundleRepository.create(bundle);
  }

  async getUserSubscriptions(userId: number): Promise<SubscriptionBundle[]> {
    return await this.subscriptionBundleRepository.findByUserId(userId);
  }

  async getActiveSubscriptions(userId: number): Promise<SubscriptionBundle[]> {
    return await this.subscriptionBundleRepository.findActiveByUserId(userId);
  }

  async cancelSubscription(bundleId: number): Promise<SubscriptionBundle> {
    const bundle = await this.subscriptionBundleRepository.findById(bundleId);
    if (!bundle) {
      throw new Error('Subscription bundle not found');
    }

    bundle.cancel();
    return await this.subscriptionBundleRepository.update(bundle);
  }

  async processRenewals(): Promise<void> {
    // This would typically be called by a cron job
    // Get all active subscriptions that need renewal
    // For simplicity, we'll process all active subscriptions and check if they need renewal
    // In production, you'd query for subscriptions where renewal_date <= now and auto_renew = true
    // Implementation is handled by subscriptionRenewalJob.ts
  }

  async simulateBillingCycle(): Promise<void> {
    // Simulate billing for subscriptions that need renewal
    // Randomly mark some as failed payment
    // This is a simplified version - in production, you'd have a more sophisticated query
    // Implementation is handled by subscriptionRenewalJob.ts
  }

  async renewSubscription(bundleId: number): Promise<SubscriptionBundle> {
    const bundle = await this.subscriptionBundleRepository.findById(bundleId);
    if (!bundle) {
      throw new Error('Subscription bundle not found');
    }

    if (!bundle.autoRenew) {
      throw new Error('Auto-renew is disabled for this subscription');
    }

    // Simulate payment (randomly fail 10% of the time)
    const paymentSuccess = Math.random() > 0.1;

    if (!paymentSuccess) {
      bundle.deactivate();
      await this.subscriptionBundleRepository.update(bundle);
      throw new Error('Payment failed. Subscription has been deactivated.');
    }

    // Renew the subscription
    const newStartDate = new Date();
    bundle.renew(newStartDate);
    const updated = await this.subscriptionBundleRepository.update(bundle);

    // Reset bundle usage
    if (updated.id) {
      await this.subscriptionBundleRepository.updateBundleUsage(updated.id, 0);
    }

    return updated;
  }
}


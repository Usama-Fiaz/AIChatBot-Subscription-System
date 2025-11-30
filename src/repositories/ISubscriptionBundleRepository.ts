import { SubscriptionBundle } from '../domain/subscriptions/SubscriptionBundle';

export interface ISubscriptionBundleRepository {
  findById(id: number): Promise<SubscriptionBundle | null>;
  findByUserId(userId: number): Promise<SubscriptionBundle[]>;
  findActiveByUserId(userId: number): Promise<SubscriptionBundle[]>;
  findActiveWithQuotaByUserId(userId: number): Promise<SubscriptionBundle[]>;
  create(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
  update(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
  getBundleUsage(bundleId: number): Promise<number>;
  updateBundleUsage(bundleId: number, messagesUsed: number): Promise<void>;
}


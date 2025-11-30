export enum SubscriptionTier {
  BASIC = 'Basic',
  PRO = 'Pro',
  ENTERPRISE = 'Enterprise',
}

export class SubscriptionTierConfig {
  private static readonly TIER_CONFIGS: Record<SubscriptionTier, { maxMessages: number }> = {
    [SubscriptionTier.BASIC]: { maxMessages: 10 },
    [SubscriptionTier.PRO]: { maxMessages: 100 },
    [SubscriptionTier.ENTERPRISE]: { maxMessages: -1 }, // -1 means unlimited
  };

  public static getMaxMessages(tier: SubscriptionTier): number {
    return this.TIER_CONFIGS[tier].maxMessages;
  }

  public static isUnlimited(tier: SubscriptionTier): boolean {
    return this.getMaxMessages(tier) === -1;
  }
}


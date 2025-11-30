import { BaseEntity } from '../common/BaseEntity';
import { SubscriptionTier, SubscriptionTierConfig } from './SubscriptionTier';
import { BillingCycle, BillingCycleCalculator } from './BillingCycle';

export class SubscriptionBundle extends BaseEntity {
  private _userId: number;
  private _tier: SubscriptionTier;
  private _billingCycle: BillingCycle;
  private _maxMessages: number;
  private _price: number;
  private _startDate: Date;
  private _endDate: Date;
  private _renewalDate: Date | null;
  private _autoRenew: boolean;
  private _isActive: boolean;
  private _messagesUsed: number = 0;

  constructor(
    userId: number,
    tier: SubscriptionTier,
    billingCycle: BillingCycle,
    price: number,
    startDate: Date,
    id: number | null = null,
    renewalDate: Date | null = null,
    autoRenew: boolean = true,
    isActive: boolean = true,
    messagesUsed: number = 0,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this._userId = userId;
    this._tier = tier;
    this._billingCycle = billingCycle;
    this._maxMessages = SubscriptionTierConfig.getMaxMessages(tier);
    this._price = price;
    this._startDate = startDate;
    this._endDate = BillingCycleCalculator.calculateEndDate(startDate, billingCycle);
    this._renewalDate = renewalDate || BillingCycleCalculator.calculateRenewalDate(this._endDate, billingCycle);
    this._autoRenew = autoRenew;
    this._isActive = isActive;
    this._messagesUsed = messagesUsed;
  }

  get userId(): number {
    return this._userId;
  }

  get tier(): SubscriptionTier {
    return this._tier;
  }

  get billingCycle(): BillingCycle {
    return this._billingCycle;
  }

  get maxMessages(): number {
    return this._maxMessages;
  }

  get price(): number {
    return this._price;
  }

  get startDate(): Date {
    return this._startDate;
  }

  get endDate(): Date {
    return this._endDate;
  }

  get renewalDate(): Date | null {
    return this._renewalDate;
  }

  get autoRenew(): boolean {
    return this._autoRenew;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get messagesUsed(): number {
    return this._messagesUsed;
  }

  get remainingQuota(): number {
    if (SubscriptionTierConfig.isUnlimited(this._tier)) {
      return -1; // -1 means unlimited
    }
    return Math.max(0, this._maxMessages - this._messagesUsed);
  }

  get hasQuota(): boolean {
    if (!this._isActive) {
      return false;
    }
    const now = new Date();
    if (now < this._startDate || now > this._endDate) {
      return false;
    }
    return this.remainingQuota > 0 || SubscriptionTierConfig.isUnlimited(this._tier);
  }

  public useQuota(amount: number = 1): void {
    if (!this.hasQuota) {
      throw new Error('Subscription bundle has no available quota');
    }
    if (!SubscriptionTierConfig.isUnlimited(this._tier)) {
      if (this._messagesUsed + amount > this._maxMessages) {
        throw new Error('Insufficient quota in subscription bundle');
      }
      this._messagesUsed += amount;
    }
    this.setUpdatedAt();
  }

  public cancel(): void {
    this._autoRenew = false;
    this.setUpdatedAt();
  }

  public deactivate(): void {
    this._isActive = false;
    this.setUpdatedAt();
  }

  public renew(newStartDate: Date): void {
    if (!this._autoRenew) {
      throw new Error('Auto-renew is disabled for this subscription');
    }
    this._startDate = newStartDate;
    this._endDate = BillingCycleCalculator.calculateEndDate(newStartDate, this._billingCycle);
    this._renewalDate = BillingCycleCalculator.calculateRenewalDate(this._endDate, this._billingCycle);
    this._messagesUsed = 0;
    this._isActive = true;
    this.setUpdatedAt();
  }

  public setMessagesUsed(count: number): void {
    this._messagesUsed = count;
    this.setUpdatedAt();
  }
}


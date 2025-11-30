import { BaseEntity } from '../common/BaseEntity';

export class MonthlyUsage extends BaseEntity {
  private _userId: number;
  private _year: number;
  private _month: number;
  private _freeMessagesUsed: number;

  constructor(
    userId: number,
    year: number,
    month: number,
    freeMessagesUsed: number = 0,
    id: number | null = null,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this._userId = userId;
    this._year = year;
    this._month = month;
    this._freeMessagesUsed = freeMessagesUsed;
  }

  get userId(): number {
    return this._userId;
  }

  get year(): number {
    return this._year;
  }

  get month(): number {
    return this._month;
  }

  get freeMessagesUsed(): number {
    return this._freeMessagesUsed;
  }

  get remainingFreeQuota(): number {
    return Math.max(0, 3 - this._freeMessagesUsed);
  }

  get hasFreeQuota(): boolean {
    return this._freeMessagesUsed < 3;
  }

  public useFreeQuota(amount: number = 1): void {
    if (!this.hasFreeQuota) {
      throw new Error('No free quota remaining for this month');
    }
    if (this._freeMessagesUsed + amount > 3) {
      throw new Error('Insufficient free quota');
    }
    this._freeMessagesUsed += amount;
    this.setUpdatedAt();
  }

  public reset(): void {
    this._freeMessagesUsed = 0;
    this.setUpdatedAt();
  }
}


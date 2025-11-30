import { BaseEntity } from '../common/BaseEntity';

export class ChatMessage extends BaseEntity {
  private _userId: number;
  private _question: string;
  private _answer: string;
  private _tokensUsed: number;
  private _subscriptionBundleId: number | null;
  private _usedFreeQuota: boolean;

  constructor(
    userId: number,
    question: string,
    answer: string,
    tokensUsed: number,
    subscriptionBundleId: number | null = null,
    usedFreeQuota: boolean = false,
    id: number | null = null,
    createdAt?: Date
  ) {
    super(id, createdAt);
    this._userId = userId;
    this._question = question;
    this._answer = answer;
    this._tokensUsed = tokensUsed;
    this._subscriptionBundleId = subscriptionBundleId;
    this._usedFreeQuota = usedFreeQuota;
  }

  get userId(): number {
    return this._userId;
  }

  get question(): string {
    return this._question;
  }

  get answer(): string {
    return this._answer;
  }

  get tokensUsed(): number {
    return this._tokensUsed;
  }

  get subscriptionBundleId(): number | null {
    return this._subscriptionBundleId;
  }

  get usedFreeQuota(): boolean {
    return this._usedFreeQuota;
  }
}


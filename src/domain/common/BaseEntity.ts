export abstract class BaseEntity {
  protected _id: number | null;
  protected _createdAt: Date;
  protected _updatedAt: Date;

  constructor(id: number | null = null, createdAt?: Date, updatedAt?: Date) {
    this._id = id;
    this._createdAt = createdAt || new Date();
    this._updatedAt = updatedAt || new Date();
  }

  get id(): number | null {
    return this._id;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  protected setUpdatedAt(): void {
    this._updatedAt = new Date();
  }
}


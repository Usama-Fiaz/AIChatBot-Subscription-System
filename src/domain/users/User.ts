import { BaseEntity } from '../common/BaseEntity';

export class User extends BaseEntity {
  private _email: string;
  private _name: string;

  constructor(email: string, name: string, id: number | null = null, createdAt?: Date, updatedAt?: Date) {
    super(id, createdAt, updatedAt);
    this._email = email;
    this._name = name;
  }

  get email(): string {
    return this._email;
  }

  get name(): string {
    return this._name;
  }

  public updateName(name: string): void {
    this._name = name;
    this.setUpdatedAt();
  }
}


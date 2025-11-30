import { User } from '../domain/users/User';
import { IUserRepository } from './IUserRepository';
import db from '../database/connection';

export class UserRepository implements IUserRepository {
  async findById(id: number): Promise<User | null> {
    const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapToEntity(result.rows[0]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapToEntity(result.rows[0]);
  }

  async create(user: User): Promise<User> {
    const result = await db.query(
      'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
      [user.email, user.name]
    );
    return this.mapToEntity(result.rows[0]);
  }

  async update(user: User): Promise<User> {
    if (!user.id) {
      throw new Error('User must have an id to update');
    }
    const result = await db.query(
      'UPDATE users SET name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [user.name, user.id]
    );
    return this.mapToEntity(result.rows[0]);
  }

  private mapToEntity(row: any): User {
    return new User(row.email, row.name, row.id, row.created_at, row.updated_at);
  }
}


import { Pool, PoolClient } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/ai_chatbot_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private pool: Pool;

  private constructor() {
    this.pool = pool;
  }

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public async query(text: string, params?: unknown[]): Promise<{ rows: any[] }> {
    return this.pool.query(text, params);
  }

  public async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  public async close(): Promise<void> {
    await this.pool.end();
  }

  public async initialize(): Promise<void> {
    try {
      const fs = require('fs');
      const path = require('path');
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      // Split by semicolon and execute each statement
      const statements = schema.split(';').filter((stmt: string) => stmt.trim().length > 0);
      for (const statement of statements) {
        if (statement.trim()) {
          await this.pool.query(statement);
        }
      }
    } catch (error) {
      // If schema file doesn't exist or there's an error, try to create tables directly
      console.warn('Could not load schema file, creating tables directly');
      await this.createTables();
    }
  }

  private async createTables(): Promise<void> {
    // Create users table
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create subscription bundles table
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS subscription_bundles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        tier VARCHAR(50) NOT NULL CHECK (tier IN ('Basic', 'Pro', 'Enterprise')),
        billing_cycle VARCHAR(50) NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
        max_messages INTEGER NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP NOT NULL,
        renewal_date TIMESTAMP,
        auto_renew BOOLEAN DEFAULT true,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create chat messages table
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        tokens_used INTEGER NOT NULL,
        subscription_bundle_id INTEGER REFERENCES subscription_bundles(id) ON DELETE SET NULL,
        used_free_quota BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create monthly usage table
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS monthly_usage (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        year INTEGER NOT NULL,
        month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
        free_messages_used INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, year, month)
      )
    `);

    // Create bundle usage table
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS bundle_usage (
        id SERIAL PRIMARY KEY,
        bundle_id INTEGER NOT NULL REFERENCES subscription_bundles(id) ON DELETE CASCADE,
        messages_used INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(bundle_id)
      )
    `);

    // Create indexes
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_subscription_bundles_user_id ON subscription_bundles(user_id)
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_subscription_bundles_active ON subscription_bundles(is_active, end_date)
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id)
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at)
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_monthly_usage_user_month ON monthly_usage(user_id, year, month)
    `);
    await this.pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bundle_usage_bundle_id ON bundle_usage(bundle_id)
    `);
  }
}

export default DatabaseConnection.getInstance();


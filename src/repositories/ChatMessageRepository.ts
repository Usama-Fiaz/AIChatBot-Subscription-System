import { ChatMessage } from '../domain/chat/ChatMessage';
import { IChatMessageRepository } from './IChatMessageRepository';
import db from '../database/connection';

export class ChatMessageRepository implements IChatMessageRepository {
  async create(message: ChatMessage): Promise<ChatMessage> {
    const result = await db.query(
      `INSERT INTO chat_messages 
       (user_id, question, answer, tokens_used, subscription_bundle_id, used_free_quota) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [
        message.userId,
        message.question,
        message.answer,
        message.tokensUsed,
        message.subscriptionBundleId,
        message.usedFreeQuota,
      ]
    );
    return this.mapToEntity(result.rows[0]);
  }

  async findByUserId(userId: number, limit: number = 50): Promise<ChatMessage[]> {
    const result = await db.query(
      'SELECT * FROM chat_messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows.map((row) => this.mapToEntity(row));
  }

  private mapToEntity(row: any): ChatMessage {
    return new ChatMessage(
      row.user_id,
      row.question,
      row.answer,
      row.tokens_used,
      row.subscription_bundle_id,
      row.used_free_quota,
      row.id,
      row.created_at
    );
  }
}


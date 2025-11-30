import { ChatMessage } from '../domain/chat/ChatMessage';

export interface IChatMessageRepository {
  create(message: ChatMessage): Promise<ChatMessage>;
  findByUserId(userId: number, limit?: number): Promise<ChatMessage[]>;
}


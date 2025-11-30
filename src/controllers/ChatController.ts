import { Request, Response } from 'express';
import { ChatService, QuotaExceededError } from '../services/ChatService';
import { z } from 'zod';

const chatRequestSchema = z.object({
  question: z.string().min(1, 'Question cannot be empty'),
});

export class ChatController {
  constructor(private chatService: ChatService) {}

  async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId, 10);
      if (isNaN(userId)) {
        res.status(400).json({ error: 'Invalid user ID' });
        return;
      }

      const validationResult = chatRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json({ error: validationResult.error.errors[0].message });
        return;
      }

      const { question } = validationResult.data;
      const chatMessage = await this.chatService.processChatMessage(userId, question);

      res.status(200).json({
        id: chatMessage.id,
        question: chatMessage.question,
        answer: chatMessage.answer,
        tokensUsed: chatMessage.tokensUsed,
        subscriptionBundleId: chatMessage.subscriptionBundleId,
        usedFreeQuota: chatMessage.usedFreeQuota,
        createdAt: chatMessage.createdAt,
      });
    } catch (error) {
      if (error instanceof QuotaExceededError) {
        res.status(403).json({ error: error.message });
        return;
      }
      if (error instanceof Error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getChatHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId, 10);
      if (isNaN(userId)) {
        res.status(400).json({ error: 'Invalid user ID' });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const messages = await this.chatService.getChatHistory(userId, limit);

      res.status(200).json({
        messages: messages.map((msg) => ({
          id: msg.id,
          question: msg.question,
          answer: msg.answer,
          tokensUsed: msg.tokensUsed,
          subscriptionBundleId: msg.subscriptionBundleId,
          usedFreeQuota: msg.usedFreeQuota,
          createdAt: msg.createdAt,
        })),
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}


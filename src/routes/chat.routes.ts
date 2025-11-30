import { Router } from 'express';
import { ChatController } from '../controllers/ChatController';
import { ChatService } from '../services/ChatService';
import { ChatMessageRepository } from '../repositories/ChatMessageRepository';
import { MonthlyUsageRepository } from '../repositories/MonthlyUsageRepository';
import { SubscriptionBundleRepository } from '../repositories/SubscriptionBundleRepository';
import { UserRepository } from '../repositories/UserRepository';

const router = Router();

// Initialize dependencies
const chatMessageRepository = new ChatMessageRepository();
const monthlyUsageRepository = new MonthlyUsageRepository();
const subscriptionBundleRepository = new SubscriptionBundleRepository();
const userRepository = new UserRepository();

const chatService = new ChatService(
  chatMessageRepository,
  monthlyUsageRepository,
  subscriptionBundleRepository,
  userRepository
);

const chatController = new ChatController(chatService);

// Routes
router.post('/users/:userId/messages', (req, res) => chatController.sendMessage(req, res));
router.get('/users/:userId/messages', (req, res) => chatController.getChatHistory(req, res));

export default router;


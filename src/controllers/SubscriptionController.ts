import { Request, Response } from 'express';
import { SubscriptionService } from '../services/SubscriptionService';
import { SubscriptionTier } from '../domain/subscriptions/SubscriptionTier';
import { BillingCycle } from '../domain/subscriptions/BillingCycle';
import { z } from 'zod';

const createSubscriptionSchema = z.object({
  tier: z.enum(['Basic', 'Pro', 'Enterprise']),
  billingCycle: z.enum(['monthly', 'yearly']),
  price: z.number().positive(),
  autoRenew: z.boolean().optional().default(true),
});

export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  async createSubscription(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId, 10);
      if (isNaN(userId)) {
        res.status(400).json({ error: 'Invalid user ID' });
        return;
      }

      const validationResult = createSubscriptionSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json({ error: validationResult.error.errors[0].message });
        return;
      }

      const { tier, billingCycle, price, autoRenew } = validationResult.data;
      const bundle = await this.subscriptionService.createSubscription(
        userId,
        tier as SubscriptionTier,
        billingCycle as BillingCycle,
        price,
        autoRenew
      );

      res.status(201).json({
        id: bundle.id,
        userId: bundle.userId,
        tier: bundle.tier,
        billingCycle: bundle.billingCycle,
        maxMessages: bundle.maxMessages,
        price: bundle.price,
        startDate: bundle.startDate,
        endDate: bundle.endDate,
        renewalDate: bundle.renewalDate,
        autoRenew: bundle.autoRenew,
        isActive: bundle.isActive,
        messagesUsed: bundle.messagesUsed,
        remainingQuota: bundle.remainingQuota,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getUserSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId, 10);
      if (isNaN(userId)) {
        res.status(400).json({ error: 'Invalid user ID' });
        return;
      }

      const subscriptions = await this.subscriptionService.getUserSubscriptions(userId);

      res.status(200).json({
        subscriptions: subscriptions.map((bundle) => ({
          id: bundle.id,
          userId: bundle.userId,
          tier: bundle.tier,
          billingCycle: bundle.billingCycle,
          maxMessages: bundle.maxMessages,
          price: bundle.price,
          startDate: bundle.startDate,
          endDate: bundle.endDate,
          renewalDate: bundle.renewalDate,
          autoRenew: bundle.autoRenew,
          isActive: bundle.isActive,
          messagesUsed: bundle.messagesUsed,
          remainingQuota: bundle.remainingQuota,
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

  async getActiveSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId, 10);
      if (isNaN(userId)) {
        res.status(400).json({ error: 'Invalid user ID' });
        return;
      }

      const subscriptions = await this.subscriptionService.getActiveSubscriptions(userId);

      res.status(200).json({
        subscriptions: subscriptions.map((bundle) => ({
          id: bundle.id,
          userId: bundle.userId,
          tier: bundle.tier,
          billingCycle: bundle.billingCycle,
          maxMessages: bundle.maxMessages,
          price: bundle.price,
          startDate: bundle.startDate,
          endDate: bundle.endDate,
          renewalDate: bundle.renewalDate,
          autoRenew: bundle.autoRenew,
          isActive: bundle.isActive,
          messagesUsed: bundle.messagesUsed,
          remainingQuota: bundle.remainingQuota,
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

  async cancelSubscription(req: Request, res: Response): Promise<void> {
    try {
      const bundleId = parseInt(req.params.bundleId, 10);
      if (isNaN(bundleId)) {
        res.status(400).json({ error: 'Invalid bundle ID' });
        return;
      }

      const bundle = await this.subscriptionService.cancelSubscription(bundleId);

      res.status(200).json({
        id: bundle.id,
        userId: bundle.userId,
        tier: bundle.tier,
        billingCycle: bundle.billingCycle,
        maxMessages: bundle.maxMessages,
        price: bundle.price,
        startDate: bundle.startDate,
        endDate: bundle.endDate,
        renewalDate: bundle.renewalDate,
        autoRenew: bundle.autoRenew,
        isActive: bundle.isActive,
        messagesUsed: bundle.messagesUsed,
        remainingQuota: bundle.remainingQuota,
        message: 'Subscription cancelled. It will not auto-renew.',
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async renewSubscription(req: Request, res: Response): Promise<void> {
    try {
      const bundleId = parseInt(req.params.bundleId, 10);
      if (isNaN(bundleId)) {
        res.status(400).json({ error: 'Invalid bundle ID' });
        return;
      }

      const bundle = await this.subscriptionService.renewSubscription(bundleId);

      res.status(200).json({
        id: bundle.id,
        userId: bundle.userId,
        tier: bundle.tier,
        billingCycle: bundle.billingCycle,
        maxMessages: bundle.maxMessages,
        price: bundle.price,
        startDate: bundle.startDate,
        endDate: bundle.endDate,
        renewalDate: bundle.renewalDate,
        autoRenew: bundle.autoRenew,
        isActive: bundle.isActive,
        messagesUsed: bundle.messagesUsed,
        remainingQuota: bundle.remainingQuota,
        message: 'Subscription renewed successfully.',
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


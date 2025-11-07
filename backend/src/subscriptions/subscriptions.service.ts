import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SubscriptionsService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });
  }

  async createCheckoutSession(userId: string, priceId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    let customerId = user?.stripeCustomerId;

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user?.email,
        metadata: { userId },
      });
      customerId = customer.id;
      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId },
      });
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${this.configService.get('FRONTEND_URL')}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get('FRONTEND_URL')}/subscription/cancel`,
    });

    return { sessionId: session.id, url: session.url };
  }

  async handleWebhook(signature: string, body: Buffer) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    const event = this.stripe.webhooks.constructEvent(body, signature, webhookSecret || '');

    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await this.handleSubscriptionChange(event.data.object as Stripe.Subscription);
        break;
    }

    return { received: true };
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const subscription = await this.stripe.subscriptions.retrieve(
      session.subscription as string,
    );
    await this.updateUserSubscription(subscription);
  }

  private async handleSubscriptionChange(subscription: Stripe.Subscription) {
    await this.updateUserSubscription(subscription);
  }

  private async updateUserSubscription(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    const user = await this.prisma.user.findUnique({
      where: { stripeCustomerId: customerId },
    });

    if (!user) return;

    const tier = this.getTierFromPriceId(subscription.items.data[0]?.price.id);
    const status = this.mapSubscriptionStatus(subscription.status);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { subscriptionTier: tier },
    });

    await this.prisma.subscription.upsert({
      where: { userId: user.id },
      update: {
        stripeSubscriptionId: subscription.id,
        status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
      create: {
        userId: user.id,
        stripeSubscriptionId: subscription.id,
        status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });
  }

  private getTierFromPriceId(priceId: string | undefined): 'FREE' | 'PRO' | 'ENTERPRISE' {
    // This should match your Stripe price IDs
    if (!priceId) return 'FREE';
    if (priceId.includes('pro')) return 'PRO';
    if (priceId.includes('enterprise')) return 'ENTERPRISE';
    return 'FREE';
  }

  private mapSubscriptionStatus(
    status: Stripe.Subscription.Status,
  ): 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'TRIALING' {
    switch (status) {
      case 'active':
      case 'trialing':
        return status === 'trialing' ? 'TRIALING' : 'ACTIVE';
      case 'canceled':
      case 'unpaid':
        return 'CANCELED';
      case 'past_due':
        return 'PAST_DUE';
      default:
        return 'CANCELED';
    }
  }

  async getSubscriptionStatus(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    return {
      tier: user?.subscriptionTier || 'FREE',
      status: subscription?.status || null,
      currentPeriodEnd: subscription?.currentPeriodEnd || null,
    };
  }
}


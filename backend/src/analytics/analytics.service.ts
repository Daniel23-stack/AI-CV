import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnalyticsDto } from './dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async trackEvent(userId: string, createAnalyticsDto: CreateAnalyticsDto) {
    return this.prisma.analytics.create({
      data: {
        userId,
        ...createAnalyticsDto,
      },
    });
  }

  async getUserAnalytics(userId: string, startDate?: Date, endDate?: Date) {
    const where: any = { userId };
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    const events = await this.prisma.analytics.findMany({
      where,
      orderBy: { timestamp: 'desc' },
    });

    // Aggregate by event type
    const aggregated = events.reduce((acc: any, event) => {
      if (!acc[event.eventType]) {
        acc[event.eventType] = 0;
      }
      acc[event.eventType]++;
      return acc;
    }, {});

    return {
      totalEvents: events.length,
      eventsByType: aggregated,
      recentEvents: events.slice(0, 50),
    };
  }

  async getDashboardStats(userId: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentAnalytics = await this.getUserAnalytics(userId, thirtyDaysAgo);

    const resumes = await this.prisma.resume.count({
      where: { userId },
    });

    const coverLetters = await this.prisma.coverLetter.count({
      where: { userId },
    });

    return {
      resumesCreated: resumes,
      coverLettersCreated: coverLetters,
      recentActivity: recentAnalytics,
    };
  }
}


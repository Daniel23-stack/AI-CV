import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto/template.dto';

@Injectable()
export class TemplatesService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(createTemplateDto: CreateTemplateDto) {
    const template = await this.prisma.template.create({
      data: createTemplateDto,
    });
    await this.invalidateCache();
    return template;
  }

  async findAll() {
    const cacheKey = 'templates:all';
    const cached = await this.redisService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const templates = await this.prisma.template.findMany({
      orderBy: { createdAt: 'desc' },
    });

    await this.redisService.set(cacheKey, JSON.stringify(templates), 3600); // Cache for 1 hour
    return templates;
  }

  async findOne(id: string) {
    const cacheKey = `template:${id}`;
    const cached = await this.redisService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    await this.redisService.set(cacheKey, JSON.stringify(template), 3600);
    return template;
  }

  async update(id: string, updateTemplateDto: UpdateTemplateDto) {
    const template = await this.prisma.template.update({
      where: { id },
      data: updateTemplateDto,
    });
    await this.invalidateCache();
    return template;
  }

  async remove(id: string) {
    await this.prisma.template.delete({
      where: { id },
    });
    await this.invalidateCache();
  }

  private async invalidateCache() {
    await this.redisService.del('templates:all');
    // Could also invalidate individual template caches if needed
  }
}


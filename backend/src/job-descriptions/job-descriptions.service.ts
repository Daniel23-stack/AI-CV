import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateJobDescriptionDto } from './dto/job-description.dto';

@Injectable()
export class JobDescriptionsService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async create(userId: string, createJobDescriptionDto: CreateJobDescriptionDto) {
    // Generate embeddings for the job description
    const embeddings = await this.aiService.generateEmbedding(createJobDescriptionDto.text);

    return this.prisma.jobDescription.create({
      data: {
        userId,
        text: createJobDescriptionDto.text,
        embeddings: JSON.stringify(embeddings),
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.jobDescription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const jobDescription = await this.prisma.jobDescription.findUnique({
      where: { id },
    });

    if (!jobDescription) {
      throw new NotFoundException('Job description not found');
    }

    if (jobDescription.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return jobDescription;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // Check ownership
    return this.prisma.jobDescription.delete({
      where: { id },
    });
  }
}


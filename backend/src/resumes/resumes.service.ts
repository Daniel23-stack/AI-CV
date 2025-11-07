import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { PdfService } from '../pdf/pdf.service';
import { CreateResumeDto, UpdateResumeDto } from './dto/resume.dto';

@Injectable()
export class ResumesService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private pdfService: PdfService,
  ) {}

  async create(userId: string, createResumeDto: CreateResumeDto) {
    return this.prisma.resume.create({
      data: {
        ...createResumeDto,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.resume.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const resume = await this.prisma.resume.findUnique({
      where: { id },
      include: { template: true },
    });

    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    if (resume.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return resume;
  }

  async update(id: string, userId: string, updateResumeDto: UpdateResumeDto) {
    await this.findOne(id, userId); // Check ownership
    return this.prisma.resume.update({
      where: { id },
      data: updateResumeDto,
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // Check ownership
    return this.prisma.resume.delete({
      where: { id },
    });
  }

  async optimizeResume(id: string, userId: string, jobDescription: string) {
    const resume = await this.findOne(id, userId);
    return this.aiService.optimizeResume(resume.content as any, jobDescription);
  }

  async generatePdf(id: string, userId: string) {
    const resume = await this.findOne(id, userId);
    const template = resume.template;
    return this.pdfService.generateResumePdf(resume.content as any, template?.config as any);
  }
}


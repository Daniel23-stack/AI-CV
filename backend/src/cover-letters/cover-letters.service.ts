import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { PdfService } from '../pdf/pdf.service';
import { CreateCoverLetterDto, UpdateCoverLetterDto } from './dto/cover-letter.dto';

@Injectable()
export class CoverLettersService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private pdfService: PdfService,
  ) {}

  async create(userId: string, createCoverLetterDto: CreateCoverLetterDto) {
    // Verify resume belongs to user
    const resume = await this.prisma.resume.findUnique({
      where: { id: createCoverLetterDto.resumeId },
    });

    if (!resume || resume.userId !== userId) {
      throw new ForbiddenException('Resume not found or access denied');
    }

    // Generate cover letter using AI
    const resumeContent = resume.content as any;
    const coverLetterContent = await this.aiService.generateCoverLetter(
      resumeContent,
      createCoverLetterDto.jobDescription,
    );

    return this.prisma.coverLetter.create({
      data: {
        userId,
        resumeId: createCoverLetterDto.resumeId,
        jobDescription: createCoverLetterDto.jobDescription,
        content: coverLetterContent,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.coverLetter.findMany({
      where: { userId },
      include: { resume: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const coverLetter = await this.prisma.coverLetter.findUnique({
      where: { id },
      include: { resume: true },
    });

    if (!coverLetter) {
      throw new NotFoundException('Cover letter not found');
    }

    if (coverLetter.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return coverLetter;
  }

  async update(id: string, userId: string, updateCoverLetterDto: UpdateCoverLetterDto) {
    await this.findOne(id, userId); // Check ownership
    return this.prisma.coverLetter.update({
      where: { id },
      data: updateCoverLetterDto,
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // Check ownership
    return this.prisma.coverLetter.delete({
      where: { id },
    });
  }

  async generatePdf(id: string, userId: string) {
    const coverLetter = await this.findOne(id, userId);
    return this.pdfService.generateCoverLetterPdf(coverLetter.content);
  }
}


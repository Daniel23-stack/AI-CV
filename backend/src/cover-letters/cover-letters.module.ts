import { Module } from '@nestjs/common';
import { CoverLettersService } from './cover-letters.service';
import { CoverLettersController } from './cover-letters.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { PdfModule } from '../pdf/pdf.module';

@Module({
  imports: [PrismaModule, AiModule, PdfModule],
  providers: [CoverLettersService],
  controllers: [CoverLettersController],
  exports: [CoverLettersService],
})
export class CoverLettersModule {}


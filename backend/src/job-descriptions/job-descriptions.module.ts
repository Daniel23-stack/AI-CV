import { Module } from '@nestjs/common';
import { JobDescriptionsService } from './job-descriptions.service';
import { JobDescriptionsController } from './job-descriptions.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [PrismaModule, AiModule],
  providers: [JobDescriptionsService],
  controllers: [JobDescriptionsController],
  exports: [JobDescriptionsService],
})
export class JobDescriptionsModule {}


import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimit } from '../common/decorators/rate-limit.decorator';
import { RateLimitGuard } from '../common/guards/rate-limit.guard';

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('generate-section')
  @UseGuards(RateLimitGuard)
  @RateLimit(20, 60) // 20 requests per minute
  @ApiOperation({ summary: 'Generate a resume section using AI' })
  generateSection(@Request() req, @Body() body: { sectionType: string; context: any }) {
    return this.aiService.generateResumeSection(body.sectionType, body.context);
  }

  @Post('generate-embedding')
  @UseGuards(RateLimitGuard)
  @RateLimit(50, 60) // 50 requests per minute
  @ApiOperation({ summary: 'Generate embedding for text' })
  generateEmbedding(@Request() req, @Body() body: { text: string }) {
    return this.aiService.generateEmbedding(body.text);
  }
}


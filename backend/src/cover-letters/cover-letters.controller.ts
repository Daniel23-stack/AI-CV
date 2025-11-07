import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CoverLettersService } from './cover-letters.service';
import { CreateCoverLetterDto, UpdateCoverLetterDto } from './dto/cover-letter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimit } from '../common/decorators/rate-limit.decorator';
import { RateLimitGuard } from '../common/guards/rate-limit.guard';
import { Response } from 'express';

@ApiTags('cover-letters')
@Controller('cover-letters')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CoverLettersController {
  constructor(private readonly coverLettersService: CoverLettersService) {}

  @Post()
  @UseGuards(RateLimitGuard)
  @RateLimit(5, 60) // 5 requests per minute for AI generation
  @ApiOperation({ summary: 'Create a new cover letter' })
  create(@Request() req, @Body() createCoverLetterDto: CreateCoverLetterDto) {
    return this.coverLettersService.create(req.user.id, createCoverLetterDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cover letters for current user' })
  findAll(@Request() req) {
    return this.coverLettersService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a cover letter by ID' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.coverLettersService.findOne(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a cover letter' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateCoverLetterDto: UpdateCoverLetterDto,
  ) {
    return this.coverLettersService.update(id, req.user.id, updateCoverLetterDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a cover letter' })
  remove(@Request() req, @Param('id') id: string) {
    return this.coverLettersService.remove(id, req.user.id);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Generate PDF for a cover letter' })
  async generatePdf(@Request() req, @Param('id') id: string, @Res() res: Response) {
    const pdfBuffer = await this.coverLettersService.generatePdf(id, req.user.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=cover-letter-${id}.pdf`);
    res.send(pdfBuffer);
  }
}


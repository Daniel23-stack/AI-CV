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
import { ResumesService } from './resumes.service';
import { CreateResumeDto, UpdateResumeDto } from './dto/resume.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimit } from '../common/decorators/rate-limit.decorator';
import { RateLimitGuard } from '../common/guards/rate-limit.guard';
import { Response } from 'express';

@ApiTags('resumes')
@Controller('resumes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new resume' })
  create(@Request() req, @Body() createResumeDto: CreateResumeDto) {
    return this.resumesService.create(req.user.id, createResumeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all resumes for current user' })
  findAll(@Request() req) {
    return this.resumesService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a resume by ID' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.resumesService.findOne(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a resume' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateResumeDto: UpdateResumeDto,
  ) {
    return this.resumesService.update(id, req.user.id, updateResumeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a resume' })
  remove(@Request() req, @Param('id') id: string) {
    return this.resumesService.remove(id, req.user.id);
  }

  @Post(':id/optimize')
  @UseGuards(RateLimitGuard)
  @RateLimit(10, 60) // 10 requests per minute
  @ApiOperation({ summary: 'Optimize resume based on job description' })
  optimize(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { jobDescription: string },
  ) {
    return this.resumesService.optimizeResume(id, req.user.id, body.jobDescription);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Generate PDF for a resume' })
  async generatePdf(@Request() req, @Param('id') id: string, @Res() res: Response) {
    const pdfBuffer = await this.resumesService.generatePdf(id, req.user.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=resume-${id}.pdf`);
    res.send(pdfBuffer);
  }
}


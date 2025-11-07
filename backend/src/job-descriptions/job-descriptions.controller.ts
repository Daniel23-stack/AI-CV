import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JobDescriptionsService } from './job-descriptions.service';
import { CreateJobDescriptionDto } from './dto/job-description.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('job-descriptions')
@Controller('job-descriptions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class JobDescriptionsController {
  constructor(private readonly jobDescriptionsService: JobDescriptionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new job description with embeddings' })
  create(@Request() req, @Body() createJobDescriptionDto: CreateJobDescriptionDto) {
    return this.jobDescriptionsService.create(req.user.id, createJobDescriptionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all job descriptions for current user' })
  findAll(@Request() req) {
    return this.jobDescriptionsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a job description by ID' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.jobDescriptionsService.findOne(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a job description' })
  remove(@Request() req, @Param('id') id: string) {
    return this.jobDescriptionsService.remove(id, req.user.id);
  }
}


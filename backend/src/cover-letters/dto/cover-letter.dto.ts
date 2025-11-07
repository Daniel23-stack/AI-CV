import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCoverLetterDto {
  @ApiProperty()
  @IsString()
  resumeId: string;

  @ApiProperty()
  @IsString()
  jobDescription: string;
}

export class UpdateCoverLetterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  jobDescription?: string;
}


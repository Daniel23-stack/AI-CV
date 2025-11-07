import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateResumeDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsObject()
  content: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  templateId?: string;
}

export class UpdateResumeDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  content?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  templateId?: string;
}


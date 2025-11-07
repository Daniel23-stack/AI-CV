import { IsString, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAnalyticsDto {
  @ApiProperty()
  @IsString()
  eventType: string;

  @ApiProperty()
  @IsObject()
  metadata: any;
}


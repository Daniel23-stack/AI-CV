import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJobDescriptionDto {
  @ApiProperty()
  @IsString()
  text: string;
}


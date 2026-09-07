import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: '¡Se ve delicioso!' })
  @IsString()
  @MaxLength(1000)
  content: string;
}

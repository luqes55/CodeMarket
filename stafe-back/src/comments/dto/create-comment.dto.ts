
import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: '¡Se ve delicioso!',
  })
  @IsString()
  @MaxLength(1000)
  content: string;

  @ApiProperty({
    example: 'Juan Pérez',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  visitorName?: string;
}

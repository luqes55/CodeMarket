import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class CreatePostDto {
  @ApiProperty({
    example: '¡Nuevo menú disponible esta semana!',
  })
  @IsString()
  content: string;

  @ApiProperty({
    example: 'post',
    enum: ['post', 'promotion', 'event'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['post', 'promotion', 'event'])
  type?: 'post' | 'promotion' | 'event';

  @ApiProperty({
    example: ['https://res.cloudinary.com/.../foto.jpg'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({
    example: '665abc123',
    description:
      'Si el post lo publica un negocio, el id del negocio debe pertenecer al usuario autenticado.',
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  business?: string;

  @ApiProperty({
    example: '2026-10-30T23:59:59.000Z',
    description:
      'Fecha límite de la promoción. Obligatoria únicamente cuando type = promotion.',
    required: false,
  })
  @ValidateIf((dto) => dto.type === 'promotion')
  @IsDateString()
  promotionEndsAt?: string;
}
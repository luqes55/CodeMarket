import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class CategoryFieldDto {
  @ApiProperty({ example: 'checkInTime' })
  @IsString()
  key: string;

  @ApiProperty({ example: 'Hora de check-in' })
  @IsString()
  label: string;

  @ApiProperty({
    example: 'text',
    enum: ['text', 'textarea', 'number', 'boolean', 'select', 'date'],
  })
  @IsEnum(['text', 'textarea', 'number', 'boolean', 'select', 'date'])
  type: 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'date';

  @ApiProperty({ example: ['Sí', 'No'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Restaurantes',
    description: 'Nombre de la categoría',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Lugares de comida y bebidas',
    required: false,
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: 'Platos',
    description: 'Cómo se llaman los items/productos en esta categoría',
    required: false,
  })
  @IsOptional()
  @IsString()
  itemLabel?: string;

  @ApiProperty({
    type: [CategoryFieldDto],
    required: false,
    description: 'Campos dinámicos que aplican al perfil del negocio',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryFieldDto)
  businessFields?: CategoryFieldDto[];

  @ApiProperty({
    type: [CategoryFieldDto],
    required: false,
    description: 'Campos dinámicos que aplican a cada item/producto',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryFieldDto)
  itemFields?: CategoryFieldDto[];
}

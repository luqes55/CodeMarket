
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Bandeja Paisa' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Plato típico antioqueño' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 25000, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: '665abc123' })
  @IsString()
  business: string;

  @ApiPropertyOptional({
    enum: ['PRODUCT', 'MENU_ITEM'],
    example: 'MENU_ITEM',
    description:
      'PRODUCT para artículos comerciales o MENU_ITEM para platos y bebidas.',
  })
  @IsOptional()
  @IsIn(['PRODUCT', 'MENU_ITEM'])
  type?: 'PRODUCT' | 'MENU_ITEM';

  @ApiPropertyOptional({
    example: 'https://res.cloudinary.com/demo/image.jpg',
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({
    example: [
      'https://res.cloudinary.com/demo/image-1.jpg',
      'https://res.cloudinary.com/demo/image-2.jpg',
    ],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({
    example: { available: true, category: 'Platos principales' },
    description: 'Campos dinámicos definidos por category.itemFields',
  })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, any>;
}

import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateBusinessDto {
  @ApiProperty({
    example: 'Restaurante El Sabor',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Restaurante de comida típica',
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: '3001234567',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    example: 'Centro histórico',
  })
  @IsString()
  address: string;

  @ApiProperty({
    example: '66abc123456789abcdef0123',
    description: 'ID de la categoría existente en MongoDB',
  })
  @IsMongoId()
  category: string;

  @ApiProperty({
    example: {
      checkInTime: '15:00',
      hasParking: true,
    },
    description:
      'Valores para los campos dinámicos definidos en la categoría (businessFields)',
    required: false,
  })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, any>;
}
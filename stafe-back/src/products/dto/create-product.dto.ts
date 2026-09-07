import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {

  @ApiProperty({
    example: 'Bandeja Paisa',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Plato típico antioqueño',
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: 25000,
  })
  @IsNumber()
  price: number;

  @ApiProperty({
    example: '665abc123',
  })
  @IsString()
  business: string;

  @ApiProperty({
    example: { capacity: 2, hasBreakfast: true },
    description:
      'Valores para los campos dinámicos definidos en la categoría (itemFields)',
    required: false,
  })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, any>;
}

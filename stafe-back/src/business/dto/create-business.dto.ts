import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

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
    example: '66abc123',
  })
  category: string;
}
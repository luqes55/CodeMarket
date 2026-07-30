import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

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
}
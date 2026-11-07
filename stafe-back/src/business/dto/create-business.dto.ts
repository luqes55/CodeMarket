
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  ValidateNested,
} from 'class-validator';

const WEEK_DAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export class BusinessTimeRangeDto {
  @ApiProperty({
    example: '08:00',
    description: 'Hora de apertura en formato HH:mm',
  })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de apertura debe tener el formato HH:mm',
  })
  open: string;

  @ApiProperty({
    example: '12:00',
    description: 'Hora de cierre en formato HH:mm',
  })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de cierre debe tener el formato HH:mm',
  })
  close: string;
}

export class BusinessDayHoursDto {
  @ApiProperty({
    enum: WEEK_DAYS,
    example: 'monday',
    description: 'Día de la semana',
  })
  @IsIn(WEEK_DAYS)
  day: (typeof WEEK_DAYS)[number];

  @ApiProperty({
    example: false,
    description: 'Indica si el negocio permanece cerrado este día',
  })
  @IsBoolean()
  closed: boolean;

  @ApiPropertyOptional({
    type: [BusinessTimeRangeDto],
    description: 'Jornadas de atención. Máximo dos por día',
    example: [
      { open: '08:00', close: '12:00' },
      { open: '14:00', close: '18:00' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  @Type(() => BusinessTimeRangeDto)
  intervals?: BusinessTimeRangeDto[];
}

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

  @ApiPropertyOptional({
    example:
      'https://res.cloudinary.com/demo/image/upload/logo.jpg',
    description: 'URL del logo del negocio',
  })
  @IsOptional()
  @IsString()
  @IsUrl({ require_tld: true })
  logo?: string;

  @ApiPropertyOptional({
    example:
      'https://res.cloudinary.com/demo/image/upload/cover.jpg',
    description: 'URL de la portada del negocio',
  })
  @IsOptional()
  @IsString()
  @IsUrl({ require_tld: true })
  coverImage?: string;

  @ApiPropertyOptional({
    example: [
      'https://res.cloudinary.com/demo/image/upload/local1.jpg',
      'https://res.cloudinary.com/demo/image/upload/local2.jpg',
    ],
    description: 'URLs de las imágenes de la galería',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @IsUrl({ require_tld: true }, { each: true })
  images?: string[];

  @ApiPropertyOptional({
    type: [BusinessDayHoursDto],
    description:
      'Horario de atención del negocio, organizado por día de la semana',
    example: [
      {
        day: 'monday',
        closed: false,
        intervals: [
          { open: '08:00', close: '12:00' },
          { open: '14:00', close: '18:00' },
        ],
      },
      {
        day: 'sunday',
        closed: true,
        intervals: [],
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @ArrayUnique((item: BusinessDayHoursDto) => item.day)
  @ValidateNested({ each: true })
  @Type(() => BusinessDayHoursDto)
  businessHours?: BusinessDayHoursDto[];

  @ApiPropertyOptional({
    example: {
      checkInTime: '15:00',
      hasParking: true,
    },
    description:
      'Valores para los campos dinámicos definidos en la categoría (businessFields)',
  })
  @IsOptional()
  @IsObject()
  customFields?: Record<string, any>;
}

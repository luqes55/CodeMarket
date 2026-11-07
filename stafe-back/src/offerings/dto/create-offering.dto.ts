
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

import type { OfferingType } from '../schemas/business-offering.schema';

export class CreateOfferingDto {
  @IsIn([
    'PRODUCT',
    'MENU_ITEM',
    'SERVICE',
    'ROOM',
    'EXPERIENCE',
  ])
  type: OfferingType;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsNumber()
  @Min(0)
  price?: number | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

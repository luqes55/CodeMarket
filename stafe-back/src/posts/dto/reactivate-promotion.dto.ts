import { IsDateString, IsNotEmpty } from 'class-validator';

export class ReactivatePromotionDto {
  @IsNotEmpty()
  @IsDateString()
  promotionEndsAt: string;
}
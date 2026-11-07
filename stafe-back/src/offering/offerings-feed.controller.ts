
import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { OfferingsService } from '../offerings/offerings.service';

@ApiTags('Business Offerings')
@Controller('offerings')
export class OfferingsFeedController {
  constructor(
    private readonly offeringsService: OfferingsService,
  ) {}

  @Get('feed')
  findForFeed(@Query('limit') limit?: string) {
    const parsedLimit = Number.parseInt(
      limit ?? '10',
      10,
    );

    const safeLimit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 30)
      : 10;

    return this.offeringsService.findActiveForFeed(
      safeLimit,
    );
  }
}

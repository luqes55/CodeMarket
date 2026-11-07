
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  BusinessOffering,
  BusinessOfferingSchema,
} from './schemas/business-offering.schema';

import { OfferingsController } from './offerings.controller';
import { OfferingsService } from './offerings.service';
import { OfferingsFeedController } from '../offering/offerings-feed.controller';
import { BusinessesModule } from '../business/business.module';
import { CategoriesModule } from '../categories/category.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: BusinessOffering.name,
        schema: BusinessOfferingSchema,
      },
    ]),
    BusinessesModule,
    CategoriesModule,
    ClerkModule,
  ],
  controllers: [OfferingsController, OfferingsFeedController],
  providers: [OfferingsService],
  exports: [OfferingsService],
})
export class OfferingsModule {}

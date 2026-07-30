import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Business, BusinessSchema } from './schemas/business.schema';
import { BusinessesController } from './business.controller';
import { BusinessesService } from './business.service';

import { UsersModule } from '../user/user.module';
import { CategoriesModule } from '../categories/category.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Business.name,
        schema: BusinessSchema,
      },
    ]),
    UsersModule,
    CategoriesModule,
    ClerkModule,
  ],
  controllers: [
    BusinessesController,
  ],
  providers: [
    BusinessesService,
  ],
  exports: [
    BusinessesService,
  ],
})
export class BusinessesModule {}
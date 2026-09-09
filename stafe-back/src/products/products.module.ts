import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Product, ProductSchema } from './schemas/product.schema';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

import { BusinessesModule } from '../business/business.module';
import { CategoriesModule } from '../categories/category.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Product.name,
        schema: ProductSchema,
      },
    ]),

    BusinessesModule,
    CategoriesModule,
    ClerkModule,
  ],

  controllers: [
    ProductsController,
  ],

  providers: [
    ProductsService,
  ],
})
export class ProductsModule {}
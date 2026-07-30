import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { ClerkModule } from './clerk/clerk.module';
import { UsersModule } from './user/user.module';
import { CategoriesModule } from './categories/category.module';
import { SeedsModule } from './seed/seeds.module';
import { BusinessesModule } from './business/business.module';
import { ProductsModule } from './products/products.module';
import { ImagesModule } from './images/images.module';
import process from 'process';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MongooseModule.forRoot(process.env.MONGO_URI!),

    ClerkModule,
    UsersModule,
    CategoriesModule,
    SeedsModule,
    BusinessesModule,
    ProductsModule,
    ImagesModule,
  ],
})
export class AppModule {}
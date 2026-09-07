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
import { PostsModule } from './posts/posts.module';
import { LikesModule } from './likes/likes.module';
import { CommentsModule } from './comments/comments.module';
import { AdminModule } from './admin/admin.module';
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
    PostsModule,
    LikesModule,
    CommentsModule,
    AdminModule,
  ],
})
export class AppModule {}

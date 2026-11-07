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
import { VisitorModule } from './visitor/visitor.module';
import process from 'process';
import { FeedModule } from './feed/feed.module';
import { SavedPostsModule } from './saved-posts/saved-posts.module';
import { NotificationsModule } from './notifications/notifications.module';
import { OfferingsModule } from './offerings/offerings.module';
import { SearchModule } from './search/search.module';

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
    VisitorModule,
    FeedModule,
    SavedPostsModule,
    NotificationsModule,
    OfferingsModule,
    SearchModule,

  ],
})
export class AppModule {}

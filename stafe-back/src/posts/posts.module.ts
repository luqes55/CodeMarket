import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Post, PostSchema } from './schemas/post.schema';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

import { UsersModule } from '../user/user.module';
import { BusinessesModule } from '../business/business.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Post.name,
        schema: PostSchema,
      },
    ]),

    UsersModule,
    BusinessesModule,
    ClerkModule,
  ],

  controllers: [PostsController],

  providers: [PostsService],

  exports: [PostsService],
})
export class PostsModule {}

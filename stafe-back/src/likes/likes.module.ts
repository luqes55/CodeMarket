import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Like, LikeSchema } from './schemas/like.schema';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';

import { UsersModule } from '../user/user.module';
import { PostsModule } from '../posts/posts.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Like.name,
        schema: LikeSchema,
      },
    ]),

    UsersModule,
    PostsModule,
    ClerkModule,
  ],

  controllers: [LikesController],

  providers: [LikesService],
})
export class LikesModule {}

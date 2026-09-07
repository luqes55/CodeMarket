import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Comment, CommentSchema } from './schemas/comment.schema';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

import { UsersModule } from '../user/user.module';
import { PostsModule } from '../posts/posts.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Comment.name,
        schema: CommentSchema,
      },
    ]),

    UsersModule,
    PostsModule,
    ClerkModule,
  ],

  controllers: [CommentsController],

  providers: [CommentsService],
})
export class CommentsModule {}

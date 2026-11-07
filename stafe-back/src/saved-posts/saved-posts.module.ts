
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  SavedPost,
  SavedPostSchema,
} from './schemas/saved-post.schema';

import { SavedPostsController } from './saved-posts.controller';
import { SavedPostsService } from './saved-posts.service';

import { UsersModule } from '../user/user.module';
import { PostsModule } from '../posts/posts.module';
import { ClerkModule } from '../clerk/clerk.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: SavedPost.name,
        schema: SavedPostSchema,
      },
    ]),

    UsersModule,
    PostsModule,
    ClerkModule,
  ],

  controllers: [
    SavedPostsController,
  ],

  providers: [
    SavedPostsService,
  ],

  exports: [
    SavedPostsService,
  ],
})
export class SavedPostsModule {}

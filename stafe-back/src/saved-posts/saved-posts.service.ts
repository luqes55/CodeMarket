
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { SavedPost } from './schemas/saved-post.schema';

import { UsersService } from '../user/user.service';
import { PostsService } from '../posts/posts.service';

@Injectable()
export class SavedPostsService {
  constructor(
    @InjectModel(SavedPost.name)
    private readonly savedPostModel: Model<SavedPost>,

    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  async toggle(
    postId: string,
    clerkId: string,
  ) {
    const user =
      await this.usersService.findByClerkId(
        clerkId,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    await this.postsService.findOne(postId);

    const existing =
      await this.savedPostModel.findOne({
        user: user._id,
        post: postId,
      });

    if (existing) {
      await this.savedPostModel.deleteOne({
        _id: existing._id,
      });

      return {
        saved: false,
      };
    }

    await this.savedPostModel.create({
      user: user._id,
      post: postId,
    });

    return {
      saved: true,
    };
  }

  async hasSaved(
    postId: string,
    clerkId: string,
  ) {
    const user =
      await this.usersService.findByClerkId(
        clerkId,
      );

    if (!user) {
      return {
        saved: false,
      };
    }

    const existing =
      await this.savedPostModel.findOne({
        user: user._id,
        post: postId,
      });

    return {
      saved: !!existing,
    };
  }

  async findByUser(clerkId: string) {
    const user =
      await this.usersService.findByClerkId(
        clerkId,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    return this.savedPostModel
      .find({
        user: user._id,
      })
      .sort({
        createdAt: -1,
      })
      .populate({
        path: 'post',
        populate: [
          {
            path: 'author',
            select: 'name email avatar coverImage',
            populate: [
              {
                path: 'avatar',
              },
              {
                path: 'coverImage',
              },
            ],
          },
          {
            path: 'business',
          },
        ],
      });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Like } from './schemas/like.schema';
import { UsersService } from '../user/user.service';
import { PostsService } from '../posts/posts.service';

@Injectable()
export class LikesService {
  constructor(
    @InjectModel(Like.name)
    private readonly likeModel: Model<Like>,

    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  /**
   * Da o quita el like (toggle). Devuelve { liked: boolean }.
   */
  async toggle(postId: string, clerkId: string) {
    // Verifica que el post exista
    await this.postsService.findOne(postId);

    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.likeModel.findOne({
      post: postId,
      user: user._id,
    });

    if (existing) {
      await this.likeModel.deleteOne({ _id: existing._id });
      await this.postsService.incrementCounter(postId, 'likesCount', -1);
      return { liked: false };
    }

    await this.likeModel.create({ post: postId, user: user._id });
    await this.postsService.incrementCounter(postId, 'likesCount', 1);
    return { liked: true };
  }

  async hasLiked(postId: string, clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      return { liked: false };
    }

    const existing = await this.likeModel.findOne({
      post: postId,
      user: user._id,
    });

    return { liked: !!existing };
  }

  findByPost(postId: string) {
    return this.likeModel.find({ post: postId }).populate('user', 'name');
  }
}

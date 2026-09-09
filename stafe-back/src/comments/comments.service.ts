import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Comment } from './schemas/comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';

import { UsersService } from '../user/user.service';
import { PostsService } from '../posts/posts.service';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<Comment>,

    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
  ) {}

  async create(postId: string, dto: CreateCommentDto, clerkId: string) {
    await this.postsService.findOne(postId);

    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const comment = await this.commentModel.create({
      post: postId,
      author: user._id,
      content: dto.content,
    });

    await this.postsService.incrementCounter(postId, 'commentsCount', 1);

    return comment;
  }

  findByPost(postId: string) {
    return this.commentModel
      .find({ post: postId, active: true })
      .sort({ createdAt: -1 })
      .populate('author', 'name');
  }

  async remove(commentId: string, clerkId: string) {
    const comment = await this.commentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const user = await this.usersService.findByClerkId(clerkId);

    if (!user || comment.author.toString() !== user._id.toString()) {
      throw new ForbiddenException('You are not the author of this comment');
    }

    comment.active = false;
    await comment.save();

    await this.postsService.incrementCounter(
      comment.post.toString(),
      'commentsCount',
      -1,
    );

    return comment;
  }
}

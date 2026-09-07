import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Post } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

import { UsersService } from '../user/user.service';
import { BusinessesService } from '../business/business.service';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name)
    private readonly postModel: Model<Post>,

    private readonly usersService: UsersService,
    private readonly businessesService: BusinessesService,
  ) {}

  async create(dto: CreatePostDto, clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Si el post lo publica un negocio, verificar que el usuario sea el dueño
    if (dto.business) {
      const business = await this.businessesService.findOwnerBusiness(
        dto.business,
        clerkId,
      );

      if (!business) {
        throw new ForbiddenException(
          'You are not the owner of this business',
        );
      }

      return this.postModel.create({
        content: dto.content,
        type: dto.type ?? 'post',
        images: dto.images ?? [],
        authorModel: 'Business',
        author: business._id,
        business: business._id,
      });
    }

    // Post personal, publicado por el usuario
    return this.postModel.create({
      content: dto.content,
      type: dto.type ?? 'post',
      images: dto.images ?? [],
      authorModel: 'User',
      author: user._id,
    });
  }

  /**
   * Feed paginado por cursor (más escalable que paginar por número de página
   * en una colección que crece sin límite).
   *
   * cursor: ISO date string del `createdAt` del último post ya visto.
   */
  async findFeed(cursor?: string, limit = DEFAULT_LIMIT) {
    const safeLimit = Math.min(limit || DEFAULT_LIMIT, MAX_LIMIT);

    const filter: Record<string, any> = { active: true };

    if (cursor) {
      const cursorDate = new Date(cursor);

      if (!isNaN(cursorDate.getTime())) {
        filter.createdAt = { $lt: cursorDate };
      }
    }

    const posts = await this.postModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .populate('business')
      .populate({
        path: 'author',
        select: 'name email',
      });

    const nextCursor =
      posts.length === safeLimit
        ? posts[posts.length - 1].get('createdAt').toISOString()
        : null;

    return { posts, nextCursor };
  }

  async findByBusiness(businessId: string, cursor?: string, limit = DEFAULT_LIMIT) {
    const safeLimit = Math.min(limit || DEFAULT_LIMIT, MAX_LIMIT);

    const filter: Record<string, any> = {
      active: true,
      business: businessId,
    };

    if (cursor) {
      const cursorDate = new Date(cursor);

      if (!isNaN(cursorDate.getTime())) {
        filter.createdAt = { $lt: cursorDate };
      }
    }

    const posts = await this.postModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(safeLimit);

    const nextCursor =
      posts.length === safeLimit
        ? posts[posts.length - 1].get('createdAt').toISOString()
        : null;

    return { posts, nextCursor };
  }

  async findOne(id: string) {
    const post = await this.postModel
      .findById(id)
      .populate('business')
      .populate({ path: 'author', select: 'name email' });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  private async validateOwnership(postId: string, clerkId: string) {
    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPersonalAuthor =
      post.authorModel === 'User' && post.author.toString() === user._id.toString();

    if (isPersonalAuthor) {
      return post;
    }

    if (post.authorModel === 'Business') {
      const business = await this.businessesService.findOwnerBusiness(
        post.business!.toString(),
        clerkId,
      );

      if (business) {
        return post;
      }
    }

    throw new ForbiddenException('You are not the author of this post');
  }

  async update(id: string, dto: UpdatePostDto, clerkId: string) {
    await this.validateOwnership(id, clerkId);

    return this.postModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string, clerkId: string) {
    await this.validateOwnership(id, clerkId);

    return this.postModel.findByIdAndUpdate(
      id,
      { active: false },
      { new: true },
    );
  }

  // Usado por LikesService/CommentsService para mantener los contadores
  async incrementCounter(postId: string, field: 'likesCount' | 'commentsCount', by: number) {
    return this.postModel.findByIdAndUpdate(postId, {
      $inc: { [field]: by },
    });
  }
}

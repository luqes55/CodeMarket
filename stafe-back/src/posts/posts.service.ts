
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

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

    let promotionEndsAt: Date | undefined;

    if (dto.type === 'promotion') {
      if (!dto.promotionEndsAt) {
        throw new ForbiddenException(
          'A promotion must have an end date',
        );
      }

      promotionEndsAt = new Date(dto.promotionEndsAt);

      if (isNaN(promotionEndsAt.getTime())) {
        throw new ForbiddenException(
          'Invalid promotion end date',
        );
      }

      if (promotionEndsAt <= new Date()) {
        throw new ForbiddenException(
          'The promotion end date must be in the future',
        );
      }
    }

    // Publicación realizada en nombre de un negocio.
    if (dto.business) {
      const business =
        await this.businessesService.findOwnerBusiness(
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
        promotionEndsAt,
        active: true,
        authorModel: 'Business',
        author: business._id,
        business: business._id,
      });
    }

    // Publicación personal.
    return this.postModel.create({
      content: dto.content,
      type: dto.type ?? 'post',
      images: dto.images ?? [],
      promotionEndsAt,
      active: true,
      authorModel: 'User',
      author: user._id,
    });
  }

  /**
   * Desactiva las promociones vencidas sin eliminarlas.
   */
  private async deactivateExpiredPromotions() {
    await this.postModel.updateMany(
      {
        type: 'promotion',
        active: true,
        promotionEndsAt: {
          $lte: new Date(),
        },
      },
      {
        $set: {
          active: false,
        },
      },
    );
  }

  /**
   * Datos del autor.
   *
   * avatar y coverImage son objetos del usuario,
   * no referencias que deban poblarse por separado.
   */
  private readonly authorPopulate = {
    path: 'author',
    select: 'name username email avatar coverImage image',
  };

  /**
   * Feed público paginado.
   */
  async findFeed(
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ) {
    const safeLimit = Math.min(
      Math.max(limit || DEFAULT_LIMIT, 1),
      MAX_LIMIT,
    );

    await this.deactivateExpiredPromotions();

    const now = new Date();

    const filter: Record<string, any> = {
      active: true,
      $or: [
        { type: { $ne: 'promotion' } },
        {
          type: 'promotion',
          promotionEndsAt: { $gt: now },
        },
      ],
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
      .limit(safeLimit)
      .populate({
        path: 'business',
      })
      .populate(this.authorPopulate)
      .exec();

    const lastPost = posts[posts.length - 1];

    const nextCursor =
      posts.length === safeLimit && lastPost
        ? lastPost.get('createdAt').toISOString()
        : null;

    return {
      posts,
      nextCursor,
    };
  }

  /**
   * Publicaciones activas de un negocio.
   */
  async findByBusiness(
    businessId: string,
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ) {
    const safeLimit = Math.min(
      Math.max(limit || DEFAULT_LIMIT, 1),
      MAX_LIMIT,
    );

    await this.deactivateExpiredPromotions();

    const now = new Date();

    const filter: Record<string, any> = {
      active: true,
      business: businessId,
      $or: [
        { type: { $ne: 'promotion' } },
        {
          type: 'promotion',
          promotionEndsAt: { $gt: now },
        },
      ],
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
      .limit(safeLimit)
      .populate({ path: 'business' })
      .populate(this.authorPopulate)
      .exec();

    const lastPost = posts[posts.length - 1];

    const nextCursor =
      posts.length === safeLimit && lastPost
        ? lastPost.get('createdAt').toISOString()
        : null;

    return {
      posts,
      nextCursor,
    };
  }

  /**
   * Publicaciones activas de un usuario.
   */
  async findByUser(
    userId: string,
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ) {
    const safeLimit = Math.min(
      Math.max(limit || DEFAULT_LIMIT, 1),
      MAX_LIMIT,
    );

    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('Invalid user ID');
    }

    await this.deactivateExpiredPromotions();

    const now = new Date();
    const userObjectId = new Types.ObjectId(userId);

    const filter: Record<string, any> = {
      active: true,
      authorModel: 'User',
      author: userObjectId,
      $or: [
        { type: { $ne: 'promotion' } },
        {
          type: 'promotion',
          promotionEndsAt: { $gt: now },
        },
      ],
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
      .limit(safeLimit)
      .populate(this.authorPopulate)
      .exec();

    const lastPost = posts[posts.length - 1];

    const nextCursor =
      posts.length === safeLimit && lastPost
        ? lastPost.get('createdAt').toISOString()
        : null;

    return {
      posts,
      nextCursor,
    };
  }

  /**
   * Promociones activas.
   */
  async findActivePromotions(limit = 6) {
    const safeLimit = Math.min(Math.max(limit, 1), 30);

    await this.deactivateExpiredPromotions();

    const now = new Date();

    return this.postModel
      .find({
        type: 'promotion',
        active: true,
        promotionEndsAt: { $gt: now },
      })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .populate(this.authorPopulate)
      .populate({
        path: 'business',
      })
      .lean()
      .exec();
  }

  /**
   * Publicaciones con imágenes para Explorar.
   */
  async findDiscoverPosts(limit = 12) {
    const safeLimit = Math.min(Math.max(limit, 1), 30);

    await this.deactivateExpiredPromotions();

    const now = new Date();

    return this.postModel
      .find({
        active: true,
        type: {
          $in: ['post', 'promotion', 'event'],
        },
        images: {
          $exists: true,
          $ne: [],
        },
        $or: [
          { type: { $ne: 'promotion' } },
          {
            type: 'promotion',
            promotionEndsAt: { $gt: now },
          },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .populate(this.authorPopulate)
      .populate({
        path: 'business',
      })
      .lean()
      .exec();
  }

  /**
   * Publicaciones del usuario autenticado.
   * Incluye promociones vencidas.
   */
  async findMyPosts(
    clerkId: string,
    cursor?: string,
    limit = DEFAULT_LIMIT,
  ) {
    const safeLimit = Math.min(
      Math.max(limit || DEFAULT_LIMIT, 1),
      MAX_LIMIT,
    );

    const user =
      await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.deactivateExpiredPromotions();

    const filter: Record<string, any> = {
      authorModel: 'User',
      author: user._id,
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
      .limit(safeLimit)
      .populate(this.authorPopulate)
      .exec();

    const lastPost = posts[posts.length - 1];

    const nextCursor =
      posts.length === safeLimit && lastPost
        ? lastPost.get('createdAt').toISOString()
        : null;

    return {
      posts,
      nextCursor,
    };
  }

  /**
   * Reactiva una promoción con una nueva fecha.
   */
  async reactivatePromotion(
    id: string,
    promotionEndsAt: string,
    clerkId: string,
  ) {
    const post = await this.validateOwnership(id, clerkId);

    if (post.type !== 'promotion') {
      throw new ForbiddenException(
        'Only promotions can be reactivated',
      );
    }

    if (post.active) {
      throw new ForbiddenException(
        'This promotion is already active',
      );
    }

    const newEndDate = new Date(promotionEndsAt);

    if (isNaN(newEndDate.getTime())) {
      throw new ForbiddenException(
        'Invalid promotion end date',
      );
    }

    if (newEndDate <= new Date()) {
      throw new ForbiddenException(
        'The promotion end date must be in the future',
      );
    }

    return this.postModel.findByIdAndUpdate(
      id,
      {
        active: true,
        promotionEndsAt: newEndDate,
      },
      {
        returnDocument: 'after',
      },
    );
  }

  /**
   * Obtiene una publicación por ID con su autor y negocio.
   */
  async findOne(id: string) {
    const post = await this.postModel
      .findById(id)
      .populate({ path: 'business' })
      .populate(this.authorPopulate)
      .exec();

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  /**
   * Valida que el usuario autenticado sea propietario
   * de la publicación personal o del negocio autor.
   */
  private async validateOwnership(
    postId: string,
    clerkId: string,
  ) {
    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const user =
      await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPersonalAuthor =
      post.authorModel === 'User' &&
      post.author.toString() === user._id.toString();

    if (isPersonalAuthor) {
      return post;
    }

    if (post.authorModel === 'Business' && post.business) {
      const business =
        await this.businessesService.findOwnerBusiness(
          post.business.toString(),
          clerkId,
        );

      if (business) {
        return post;
      }
    }

    throw new ForbiddenException(
      'You are not the author of this post',
    );
  }

  async update(
    id: string,
    dto: UpdatePostDto,
    clerkId: string,
  ) {
    await this.validateOwnership(id, clerkId);

    return this.postModel.findByIdAndUpdate(
      id,
      dto,
      {
        returnDocument: 'after',
      },
    );
  }

  async remove(
    id: string,
    clerkId: string,
  ) {
    await this.validateOwnership(id, clerkId);

    return this.postModel.findByIdAndUpdate(
      id,
      {
        active: false,
      },
      {
        returnDocument: 'after',
      },
    );
  }

  /**
   * Actualiza los contadores de likes o comentarios.
   */
  async incrementCounter(
    postId: string,
    field: 'likesCount' | 'commentsCount',
    by: number,
  ) {
    return this.postModel.findByIdAndUpdate(
      postId,
      {
        $inc: {
          [field]: by,
        },
      },
    );
  }
}

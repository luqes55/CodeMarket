import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Like } from './schemas/like.schema';

import { UsersService } from '../user/user.service';
import { PostsService } from '../posts/posts.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class LikesService {
  constructor(
    @InjectModel(Like.name)
    private readonly likeModel: Model<Like>,

    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async toggle(
    postId: string,
    clerkId?: string,
    visitorId?: string,
  ) {
    /*
     * Necesitamos el post para conocer
     * quién es su autor.
     */
    const post =
      await this.postsService.findOne(postId);

    let userId: any = undefined;
    let actorName = 'Alguien';

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (!user) {
        throw new NotFoundException(
          'User not found',
        );
      }

      userId = user._id;
      actorName = user.name || 'Alguien';
    }

    /*
     * Debe existir una identidad
     */
    if (!userId && !visitorId) {
      throw new NotFoundException(
        'No se pudo identificar al usuario o visitante',
      );
    }

    const identityFilter = userId
      ? {
          post: postId,
          user: userId,
        }
      : {
          post: postId,
          visitorId,
        };

    const existing =
      await this.likeModel.findOne(
        identityFilter,
      );

    /*
     * Quitar like
     *
     * No genera notificación.
     */
    if (existing) {
      await this.likeModel.deleteOne({
        _id: existing._id,
      });

      await this.postsService.incrementCounter(
        postId,
        'likesCount',
        -1,
      );

      return {
        liked: false,
      };
    }

    /*
     * Crear like
     */
    const likeData = userId
      ? {
          post: postId,
          user: userId,
        }
      : {
          post: postId,
          visitorId,
        };

    await this.likeModel.create(likeData);

    await this.postsService.incrementCounter(
      postId,
      'likesCount',
      1,
    );

    /*
     * Notificación
     *
     * Por ahora solo notificamos cuando el post
     * pertenece a un usuario.
     *
     * Los posts de negocios los dejamos para
     * una siguiente etapa.
     */
    if (
      post.authorModel === 'User' &&
      post.author
    ) {
      const postAuthorId = post.author._id.toString();

      /*
       * No notificarse a sí mismo.
       */
      const isOwnLike =
        !!userId &&
        userId.toString() === postAuthorId;

      if (!isOwnLike) {
        await this.notificationsService.createForUser(
          {
            type: 'LIKE',

            userId: postAuthorId,

            title: 'Nueva reacción',

            message: `${actorName} reaccionó a tu publicación.`,

            ...(userId
              ? {
                  actorUserId:
                    userId.toString(),
                }
              : {
                  actorVisitorId:
                    visitorId,
                }),

            postId,
          },
        );
      }
    }

    return {
      liked: true,
    };
  }

  async hasLiked(
    postId: string,
    clerkId?: string,
    visitorId?: string,
  ) {
    let userId: any = undefined;

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (user) {
        userId = user._id;
      }
    }

    /*
     * Sin identidad
     */
    if (!userId && !visitorId) {
      return {
        liked: false,
      };
    }

    const identityFilter = userId
      ? {
          post: postId,
          user: userId,
        }
      : {
          post: postId,
          visitorId,
        };

    const existing =
      await this.likeModel.findOne(
        identityFilter,
      );

    return {
      liked: !!existing,
    };
  }

  findByPost(postId: string) {
    return this.likeModel
      .find({ post: postId })
      .populate('user', 'name avatar');
  }
}
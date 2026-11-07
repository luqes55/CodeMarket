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
import { VisitorService } from '../visitor/visitor.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<Comment>,

    private readonly usersService: UsersService,
    private readonly postsService: PostsService,
    private readonly visitorService: VisitorService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    postId: string,
    dto: CreateCommentDto,
    clerkId?: string,
    visitorId?: string,
  ) {
    /*
     * Obtenemos el post porque necesitamos
     * conocer quién es su autor.
     */
    const post =
      await this.postsService.findOne(postId);

    let userId: any = undefined;
    let actorName = 'Alguien';
    let visitorName: string | undefined;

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
     * Visitante
     */
    if (!userId) {
      if (!visitorId) {
        throw new NotFoundException(
          'No se pudo identificar al visitante',
        );
      }

      const visitor =
        await this.visitorService.findByVisitorId(
          visitorId,
        );

      if (!visitor) {
        throw new NotFoundException(
          'Visitante no encontrado',
        );
      }

      visitorName = visitor.displayName;
      actorName = visitor.displayName || 'Alguien';
    }

    /*
     * Crear comentario
     */
    const comment =
      await this.commentModel.create({
        post: postId,

        ...(userId
          ? {
              author: userId,
            }
          : {
              visitorId,
              visitorName,
            }),

        content: dto.content.trim(),
      });

    await this.postsService.incrementCounter(
      postId,
      'commentsCount',
      1,
    );

    /*
     * NOTIFICACIÓN
     *
     * Actualmente solo notificamos al propietario
     * cuando el post pertenece a un usuario.
     *
     * Los posts de negocios los dejamos para una
     * siguiente etapa, cuando definamos cómo
     * notificar al propietario del negocio.
     */
    if (
      post.authorModel === 'User' &&
      post.author
    ) {
      const postAuthorId = post.author._id.toString();

      /*
       * Evitamos crear una notificación
       * cuando el usuario comenta su propio post.
       */
      const isOwnComment =
        !!userId &&
        userId.toString() === postAuthorId;

      if (!isOwnComment) {
        await this.notificationsService.createForUser(
          {
            type: 'COMMENT',
            userId: postAuthorId,

            title: 'Nuevo comentario',

            message: `${actorName} comentó en tu publicación.`,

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
            commentId:
              comment._id.toString(),
          },
        );
      }
    }

    /*
     * Devolvemos el comentario como antes.
     */
    return this.commentModel
      .findById(comment._id)
      .populate({
        path: 'author',
        select: 'name avatar',
        populate: {
          path: 'avatar',
        },
      });
  }

  findByPost(postId: string) {
    return this.commentModel
      .find({
        post: postId,
        active: true,
      })
      .sort({ createdAt: -1 })
      .populate({
        path: 'author',
        select: 'name avatar',
        populate: {
          path: 'avatar',
        },
      });
  }

  async remove(
    commentId: string,
    clerkId?: string,
    visitorId?: string,
  ) {
    const comment =
      await this.commentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException(
        'Comment not found',
      );
    }

    let userId: any = undefined;

    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (user) {
        userId = user._id;
      }
    }

    const isUserAuthor =
      userId &&
      comment.author &&
      comment.author.toString() ===
        userId.toString();

    const isVisitorAuthor =
      visitorId &&
      comment.visitorId === visitorId;

    if (!isUserAuthor && !isVisitorAuthor) {
      throw new ForbiddenException(
        'You are not the author of this comment',
      );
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
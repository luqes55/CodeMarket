import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  InjectModel,
} from '@nestjs/mongoose';

import {
  Model,
} from 'mongoose';

import {
  Notification,
  NotificationType,
} from './schemas/notification.schema';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel:
      Model<Notification>,
  ) {}

  // ---------------------------------
  // Crear notificación para usuario
  // ---------------------------------

  async createForUser(data: {
    type: NotificationType;
    userId: string;
    title: string;
    message: string;
    actorUserId?: string;
    actorVisitorId?: string;
    postId?: string;
    commentId?: string;
  }) {
    return this.notificationModel.create({
      type: data.type,
      user: data.userId,
      title: data.title,
      message: data.message,
      actorUser: data.actorUserId,
      actorVisitorId: data.actorVisitorId,
      post: data.postId,
      comment: data.commentId,
      read: false,
    });
  }

  // ---------------------------------
  // Crear notificación para visitante
  // ---------------------------------

  async createForVisitor(data: {
    type: NotificationType;
    visitorId: string;
    title: string;
    message: string;
    actorUserId?: string;
    actorVisitorId?: string;
    postId?: string;
    commentId?: string;
  }) {
    return this.notificationModel.create({
      type: data.type,
      visitorId: data.visitorId,
      title: data.title,
      message: data.message,
      actorUser: data.actorUserId,
      actorVisitorId: data.actorVisitorId,
      post: data.postId,
      comment: data.commentId,
      read: false,
    });
  }

  // ---------------------------------
  // Notificaciones de usuario
  // ---------------------------------

  async findForUser(userId: string) {
    return this.notificationModel
      .find({
        user: userId,
      })
      .populate(
        'actorUser',
        'name username avatar',
      )
      .sort({
        createdAt: -1,
      });
  }

  // ---------------------------------
  // Notificaciones de visitante
  // ---------------------------------

  async findForVisitor(visitorId: string) {
    return this.notificationModel
      .find({
        visitorId,
      })
      .populate(
        'actorUser',
        'name username avatar',
      )
      .sort({
        createdAt: -1,
      });
  }

  // ---------------------------------
  // Marcar una notificación como leída
  // ---------------------------------

  async markAsRead(
    notificationId: string,
    userId?: string,
    visitorId?: string,
  ) {
    const notification =
      await this.notificationModel.findById(
        notificationId,
      );

    if (!notification) {
      throw new NotFoundException(
        'Notificación no encontrada',
      );
    }

    const isUserOwner =
      !!userId &&
      !!notification.user &&
      notification.user.toString() === userId;

    const isVisitorOwner =
      !!visitorId &&
      notification.visitorId === visitorId;

    if (!isUserOwner && !isVisitorOwner) {
      throw new ForbiddenException(
        'No tienes permiso para modificar esta notificación',
      );
    }

    notification.read = true;

    return notification.save();
  }

  // ---------------------------------
  // Marcar todas como leídas
  // ---------------------------------

  async markAllAsReadForUser(
    userId: string,
  ) {
    await this.notificationModel.updateMany(
      {
        user: userId,
        read: false,
      },
      {
        read: true,
      },
    );

    return {
      success: true,
    };
  }

  async markAllAsReadForVisitor(
    visitorId: string,
  ) {
    await this.notificationModel.updateMany(
      {
        visitorId,
        read: false,
      },
      {
        read: true,
      },
    );

    return {
      success: true,
    };
  }

  // ---------------------------------
  // Contador no leídas
  // ---------------------------------

  async countUnreadForUser(
    userId: string,
  ) {
    const count =
      await this.notificationModel.countDocuments({
        user: userId,
        read: false,
      });

    return {
      count,
    };
  }

  async countUnreadForVisitor(
    visitorId: string,
  ) {
    const count =
      await this.notificationModel.countDocuments({
        visitorId,
        read: false,
      });

    return {
      count,
    };
  }
}
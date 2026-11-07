import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';

export type NotificationType =
  | 'COMMENT'
  | 'COMMENT_REPLY'
  | 'LIKE'
  | 'ADMIN'
  | 'PROMOTION';

@Schema({
  timestamps: true,
})
export class Notification {
  // ---------------------------------
  // Tipo de notificación
  // ---------------------------------

  @Prop({
    required: true,
    enum: [
      'COMMENT',
      'COMMENT_REPLY',
      'LIKE',
      'ADMIN',
      'PROMOTION',
    ],
  })
  type: NotificationType;

  // ---------------------------------
  // Destinatario usuario
  // ---------------------------------

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: false,
  })
  user?: Types.ObjectId;

  // ---------------------------------
  // Destinatario visitante
  // ---------------------------------

  @Prop({
    required: false,
  })
  visitorId?: string;

  // ---------------------------------
  // Usuario que generó la acción
  // ---------------------------------

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: false,
  })
  actorUser?: Types.ObjectId;

  // ---------------------------------
  // Visitante que generó la acción
  // ---------------------------------

  @Prop({
    required: false,
  })
  actorVisitorId?: string;

  // ---------------------------------
  // Publicación relacionada
  // ---------------------------------

  @Prop({
    type: Types.ObjectId,
    ref: 'Post',
    required: false,
  })
  post?: Types.ObjectId;

  // ---------------------------------
  // Comentario relacionado
  // ---------------------------------

  @Prop({
    type: Types.ObjectId,
    ref: 'Comment',
    required: false,
  })
  comment?: Types.ObjectId;

  // ---------------------------------
  // Título
  // ---------------------------------

  @Prop({
    required: true,
  })
  title: string;

  // ---------------------------------
  // Mensaje
  // ---------------------------------

  @Prop({
    required: true,
  })
  message: string;

  // ---------------------------------
  // Estado de lectura
  // ---------------------------------

  @Prop({
    default: false,
  })
  read: boolean;
}

export const NotificationSchema =
  SchemaFactory.createForClass(
    Notification,
  );

// ---------------------------------
// Índices
// ---------------------------------

NotificationSchema.index({
  user: 1,
  read: 1,
  createdAt: -1,
});

NotificationSchema.index({
  visitorId: 1,
  read: 1,
  createdAt: -1,
});

NotificationSchema.index({
  user: 1,
  createdAt: -1,
});

NotificationSchema.index({
  visitorId: 1,
  createdAt: -1,
});
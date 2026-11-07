import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type PostAuthorModel = 'User' | 'Business';

export type PostType = 'post' | 'promotion' | 'event';

@Schema({
  timestamps: true,
})
export class Post {
  // Quién publica
  @Prop({
    required: true,
    enum: ['User', 'Business'],
  })
  authorModel: PostAuthorModel;

  @Prop({
    type: Types.ObjectId,
    required: true,
    refPath: 'authorModel',
  })
  author: Types.ObjectId;

  // Negocio asociado
  @Prop({
    type: Types.ObjectId,
    ref: 'Business',
  })
  business?: Types.ObjectId;

  // Tipo de publicación
  @Prop({
    required: true,
    enum: ['post', 'promotion', 'event'],
    default: 'post',
  })
  type: PostType;

  // Contenido
 @Prop({ required: false, default: '' })
  content: string;

  // Imágenes
  @Prop({
    type: [String],
    default: [],
  })
  images: string[];

  // Solo aplica a promociones
  @Prop({
    type: Date,
    required: false,
  })
  promotionEndsAt?: Date;

  @Prop({
    default: 0,
  })
  likesCount: number;

  @Prop({
    default: 0,
  })
  commentsCount: number;

  @Prop({
    default: true,
  })
  active: boolean;
}

export const PostSchema =
  SchemaFactory.createForClass(Post);

// Feed
PostSchema.index({
  createdAt: -1,
});

// Posts de un negocio
PostSchema.index({
  business: 1,
  createdAt: -1,
});

// Promociones por fecha
PostSchema.index({
  type: 1,
  promotionEndsAt: 1,
});
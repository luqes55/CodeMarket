import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type PostAuthorModel = 'User' | 'Business';
export type PostType = 'post' | 'promotion' | 'event';

@Schema({
  timestamps: true,
})
export class Post {
  // Quién publica: un usuario normal o un negocio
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

  // Si el post pertenece a un negocio (para mostrarlo también en su perfil)
  @Prop({
    type: Types.ObjectId,
    ref: 'Business',
  })
  business?: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['post', 'promotion', 'event'],
    default: 'post',
  })
  type: PostType;

  @Prop({ required: true })
  content: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: 0 })
  likesCount: number;

  @Prop({ default: 0 })
  commentsCount: number;

  @Prop({ default: true })
  active: boolean;
}

export const PostSchema = SchemaFactory.createForClass(Post);

// Índice clave para paginar el feed ordenado por fecha de forma eficiente
PostSchema.index({ createdAt: -1 });
PostSchema.index({ business: 1, createdAt: -1 });

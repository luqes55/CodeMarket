
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Comment {
  @Prop({
    type: Types.ObjectId,
    ref: 'Post',
    required: true,
  })
  post: Types.ObjectId;

  // Usuario autenticado
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: false,
  })
  author?: Types.ObjectId;

  // Identificador interno del visitante
  @Prop({
    required: false,
    index: true,
  })
  visitorId?: string;

  // Nombre visible del visitante
  @Prop({
    required: false,
    trim: true,
    maxlength: 100,
  })
  visitorName?: string;

  @Prop({ required: true })
  content: string;

  @Prop({ default: true })
  active: boolean;
}

export const CommentSchema =
  SchemaFactory.createForClass(Comment);

CommentSchema.index({
  post: 1,
  createdAt: -1,
});

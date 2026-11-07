import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Like {
  @Prop({
    type: Types.ObjectId,
    ref: 'Post',
    required: true,
  })
  post: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: false,
  })
  user?: Types.ObjectId;

  @Prop({
    required: false,
  })
  visitorId?: string;
}

export const LikeSchema =
  SchemaFactory.createForClass(Like);

LikeSchema.index(
  { post: 1, user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      user: { $type: 'objectId' },
    },
  },
);

LikeSchema.index(
  { post: 1, visitorId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      visitorId: { $type: 'string' },
    },
  },
);
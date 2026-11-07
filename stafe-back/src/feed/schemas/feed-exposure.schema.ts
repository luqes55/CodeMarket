import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';

@Schema({
  timestamps: true,
})
export class FeedExposure {
  @Prop({
    type: Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  })
  post: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: false,
    index: true,
  })
  user?: Types.ObjectId;

  @Prop({
    required: false,
    index: true,
  })
  visitorId?: string;

  @Prop({
    required: true,
    default: Date.now,
    index: true,
  })
  shownAt: Date;

  @Prop({
    required: true,
  })
  position: number;

  @Prop({
    required: true,
    enum: [
      'normal',
      'promotion',
      'priority',
      'recommended',
    ],
    default: 'normal',
  })
  reason:
    | 'normal'
    | 'promotion'
    | 'priority'
    | 'recommended';
}

export const FeedExposureSchema =
  SchemaFactory.createForClass(
    FeedExposure,
  );

// Índices para consultar exposiciones
FeedExposureSchema.index({
  post: 1,
  visitorId: 1,
  shownAt: -1,
});

FeedExposureSchema.index({
  post: 1,
  user: 1,
  shownAt: -1,
});
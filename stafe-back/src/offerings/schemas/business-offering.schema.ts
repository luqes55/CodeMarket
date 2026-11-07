
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';

export type OfferingType =
  | 'PRODUCT'
  | 'MENU_ITEM'
  | 'SERVICE'
  | 'ROOM'
  | 'EXPERIENCE';

@Schema({ timestamps: true })
export class BusinessOffering {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Business',
    required: true,
    index: true,
  })
  business: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['PRODUCT', 'MENU_ITEM', 'SERVICE', 'ROOM', 'EXPERIENCE'],
    required: true,
  })
  type: OfferingType;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ type: Number, min: 0, default: null })
  price?: number | null;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  attributes: Record<string, any>;

  @Prop({ default: true })
  active: boolean;
}

export const BusinessOfferingSchema =
  SchemaFactory.createForClass(BusinessOffering);

BusinessOfferingSchema.index({ business: 1, active: 1 });

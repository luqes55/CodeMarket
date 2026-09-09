import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({
  timestamps: true,
})
export class Product {

  @Prop({
    required: true,
  })
  name: string;

  @Prop()
  description?: string;

  @Prop({
    required: true,
  })
  price: number;

  @Prop()
  image?: string;

  @Prop({
    default: true,
  })
  active: boolean;

  @Prop({
    type: Types.ObjectId,
    ref: 'Business',
    required: true,
  })
  business: Types.ObjectId;

  // Campos dinámicos definidos por category.itemFields
  // Ej: { capacity: 2, hasBreakfast: true }
  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: {},
  })
  customFields: Record<string, any>;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

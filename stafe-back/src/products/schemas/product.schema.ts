
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type ProductDocument = Product & Document;

export type ProductType = 'PRODUCT' | 'MENU_ITEM';

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '' })
  description?: string;

  @Prop({ required: true, min: 0 })
  price: number;

  // PRODUCT: artículo comercial.
  // MENU_ITEM: plato, bebida u otro elemento del menú.
  @Prop({
    type: String,
    enum: ['PRODUCT', 'MENU_ITEM'],
    default: 'PRODUCT',
    index: true,
  })
  type: ProductType;

  // Imagen principal para compatibilidad con registros anteriores.
  @Prop()
  image?: string;

  // Galería de imágenes.
  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: true })
  active: boolean;

  @Prop({
    type: Types.ObjectId,
    ref: 'Business',
    required: true,
    index: true,
  })
  business: Types.ObjectId;

  // Atributos dinámicos definidos por category.itemFields.
  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: {},
  })
  customFields: Record<string, any>;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ business: 1, active: 1 });
ProductSchema.index({ business: 1, type: 1, active: 1 });

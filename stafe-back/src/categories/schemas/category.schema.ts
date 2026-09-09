import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type CategoryFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'date';

@Schema({ _id: false })
export class CategoryField {
  @Prop({ required: true })
  key: string;

  @Prop({ required: true })
  label: string;

  @Prop({
    required: true,
    enum: ['text', 'textarea', 'number', 'boolean', 'select', 'date'],
  })
  type: CategoryFieldType;

  @Prop({ type: [String], default: [] })
  options: string[];

  @Prop({ default: false })
  required: boolean;
}

export const CategoryFieldSchema = SchemaFactory.createForClass(CategoryField);

@Schema({
  timestamps: true,
})
export class Category {
  @Prop({
    required: true,
    unique: true,
  })
  name: string;

  @Prop()
  description: string;

  @Prop({
    default: true,
  })
  active: boolean;

  // Cómo se le llama al "producto/item" en esta categoría
  // Ej: 'Platos', 'Habitaciones', 'Servicios'
  @Prop({ default: 'Productos' })
  itemLabel: string;

  // Campos dinámicos que aplican al PERFIL del negocio en esta categoría
  @Prop({ type: [CategoryFieldSchema], default: [] })
  businessFields: CategoryField[];

  // Campos dinámicos que aplican a cada ITEM/PRODUCTO de esta categoría
  @Prop({ type: [CategoryFieldSchema], default: [] })
  itemFields: CategoryField[];
}

export const CategorySchema = SchemaFactory.createForClass(Category);

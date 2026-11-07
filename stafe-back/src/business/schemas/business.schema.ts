
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
export class BusinessTimeRange {
  @Prop({ required: true })
  open: string;

  @Prop({ required: true })
  close: string;
}

export const BusinessTimeRangeSchema =
  SchemaFactory.createForClass(BusinessTimeRange);

@Schema({ _id: false })
export class BusinessDayHours {
  @Prop({
    required: true,
    enum: [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ],
  })
  day: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  closed: boolean;

  @Prop({
    type: [BusinessTimeRangeSchema],
    default: [],
  })
  intervals: BusinessTimeRange[];
}

export const BusinessDayHoursSchema =
  SchemaFactory.createForClass(BusinessDayHours);

@Schema({
  timestamps: true,
})
export class Business {
  @Prop({
    required: true,
    trim: true,
  })
  name: string;

  @Prop()
  description: string;

  @Prop()
  phone: string;

  @Prop()
  address: string;

  // Logo del negocio
  @Prop()
  logo: string;

  // Imagen de portada del negocio
  @Prop()
  coverImage: string;

  // Galería de imágenes del negocio
  @Prop({
    type: [String],
    default: [],
  })
  images: string[];

  // Horario de atención por día
  @Prop({
    type: [BusinessDayHoursSchema],
    default: [],
  })
  businessHours: BusinessDayHours[];

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  owner: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Category',
    required: true,
  })
  category: Types.ObjectId;

  @Prop({
    default: true,
  })
  active: boolean;

  // Campos dinámicos definidos por la categoría
  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: {},
  })
  customFields: Record<string, any>;
}

export const BusinessSchema = SchemaFactory.createForClass(Business);

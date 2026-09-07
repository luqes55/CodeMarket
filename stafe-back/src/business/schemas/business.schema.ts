import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

@Schema({
  timestamps: true,
})
export class Business {
  @Prop({
    required: true,
  })
  name: string;

  @Prop()
  description: string;

  @Prop()
  phone: string;

  @Prop()
  address: string;

  @Prop()
  image: string;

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

  // Campos dinámicos definidos por category.businessFields
  // Ej: { checkInTime: '15:00', hasParking: true }
  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: {},
  })
  customFields: Record<string, any>;
}

export const BusinessSchema = SchemaFactory.createForClass(Business);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  timestamps: true,
})

export class User {

  @Prop({
    required: true,
    unique: true,
  })
  clerkId: string;

  @Prop()
  name: string;

  @Prop()
  email: string;

  @Prop({
    enum: [
      'CUSTOMER',
      'BUSINESS_OWNER',
      'ADMIN',
    ],
    default: 'CUSTOMER',
  })
  role: string;

  @Prop()
  phone: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({
  timestamps: true,
})
export class User {
  @Prop({
    required: true,
    unique: true,
  })
  clerkId: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  username: string;

  @Prop()
  name: string;

  @Prop()
  email: string;

  @Prop({
    enum: [
      'Cliente',
      'ADMIN',
    ],
    default: 'Cliente',
  })
  role: string;

  @Prop({ default: false, }) isVerified: boolean;

  @Prop()
  phone: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Image',
  })
  avatar?: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Image',
  })
  coverImage?: Types.ObjectId;
}

export const UserSchema =
  SchemaFactory.createForClass(User);
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({
  timestamps: true,
})
export class Image {

  @Prop({
    required: true,
  })
  url: string;


  @Prop({
    required: true,
  })
  publicId: string;


  @Prop({
    required: true,
  })
  folder: string;


  @Prop()
  format: string;


  @Prop()
  width: number;


  @Prop()
  height: number;


  @Prop()
  size: number;


  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  uploadedBy: Types.ObjectId;

}

export const ImageSchema = SchemaFactory.createForClass(Image);
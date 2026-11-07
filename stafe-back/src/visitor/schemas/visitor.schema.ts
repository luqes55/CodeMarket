import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  timestamps: true,
})
export class Visitor {
  @Prop({
    required: true,
    unique: true,
    index: true,
  })
  visitorId: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 50,
  })
  displayName: string;

  @Prop({
    required: true,
    default: Date.now,
  })
  lastSeenAt: Date;
}

export const VisitorSchema = SchemaFactory.createForClass(Visitor);
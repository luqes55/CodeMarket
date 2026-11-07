import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';

import { Visitor } from './schemas/visitor.schema';
import { CreateVisitorDto } from './dto/create-visitor.dto';

@Injectable()
export class VisitorService {
  constructor(
    @InjectModel(Visitor.name)
    private readonly visitorModel: Model<Visitor>,
  ) {}

  async create(dto: CreateVisitorDto) {
    const visitorId = randomUUID();

    return this.visitorModel.create({
      visitorId,
      displayName: dto.displayName.trim(),
      lastSeenAt: new Date(),
    });
  }

  async findByVisitorId(visitorId: string) {
    return this.visitorModel.findOne({ visitorId });
  }

  async updateLastSeen(visitorId: string) {
    return this.visitorModel.findOneAndUpdate(
      { visitorId },
      {
        lastSeenAt: new Date(),
      },
      {
        returnDocument: 'after',
      },
    );
  }
}
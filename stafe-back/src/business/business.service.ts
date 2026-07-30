import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Business } from './schemas/business.schema';
import { UsersService } from '../user/user.service';

@Injectable()
export class BusinessesService {
  constructor(
    @InjectModel(Business.name)
    private businessModel: Model<Business>,

    private usersService: UsersService,
  ) {}

  async create(data: any, clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new Error('User not found');
    }

    return this.businessModel.create({
      ...data,
      owner: user._id,
    });
  }

  findAll() {
    return this.businessModel
      .find({
        active: true,
      })
      .populate('category')
      .populate('owner');
  }

  async findById(id: string) {
    return this.businessModel
      .findById(id)
      .populate('category')
      .populate('owner');
  }

  async findByOwner(clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new Error('User not found');
    }

    return this.businessModel
      .find({
        owner: user._id,
      })
      .populate('category');
  }

  async update(id: string, data: any) {
    return this.businessModel.findByIdAndUpdate(id, data, {
      new: true,
    });
  }

  async findOwnerBusiness(
    businessId: string,
    clerkId: string,
  ) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new Error('User not found');
    }

    return this.businessModel.findOne({
      _id: businessId,
      owner: user._id,
    });
  }
}
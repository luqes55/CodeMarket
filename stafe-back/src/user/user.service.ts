import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './schemas/user.schemas';


@Injectable()
export class UsersService {

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}


  create(data: Partial<User>) {
    return this.userModel.create(data);
  }


  findByClerkId(clerkId: string) {
    return this.userModel.findOne({
      clerkId,
    });
  }


  findById(id: string) {
    return this.userModel.findById(id);
  }


  findAll() {
    return this.userModel.find();
  }


  update(
    id: string,
    data: Partial<User>,
  ) {

    return this.userModel.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
      },
    );

  }


  delete(id: string) {

    return this.userModel.findByIdAndDelete(id);

  }

  async findOrCreate(data: {
    clerkId: string;
    email?: string;
    name?: string;
  }) {
    const existingUser = await this.userModel.findOne({
      clerkId: data.clerkId,
    });

    if (existingUser) {
      return existingUser;
    }

    return this.userModel.create({
      clerkId: data.clerkId,
      email: data.email,
      name: data.name,
    });
  }

}
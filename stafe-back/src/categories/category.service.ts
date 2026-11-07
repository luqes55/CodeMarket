
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Category } from './schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name)
    private categoryModel: Model<Category>,
  ) {}

  create(data: any) {
    return this.categoryModel.create(data);
  }

  findAll() {
    return this.categoryModel.find({ active: true });
  }

  findById(id: string) {
    return this.categoryModel.findById(id);
  }

  findByName(name: string) {
    return this.categoryModel.findOne({ name });
  }

  update(id: string, data: any) {
    return this.categoryModel.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }

  upsertByName(name: string, data: Record<string, any>) {
    return this.categoryModel.findOneAndUpdate(
      { name },
      { $set: data },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Business } from './schemas/business.schema';
import { UsersService } from '../user/user.service';
import { CategoriesService } from '../categories/category.service';
import { validateCustomFields } from '../common/utils/validate-custom-fields.util';

@Injectable()
export class BusinessesService {
  constructor(
    @InjectModel(Business.name)
    private businessModel: Model<Business>,

    private usersService: UsersService,
    private categoriesService: CategoriesService,
  ) {}

  private async buildCustomFields(
    categoryId: string,
    rawCustomFields: Record<string, any> = {},
  ) {
    const category = await this.categoriesService.findById(categoryId);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return validateCustomFields(category.businessFields, rawCustomFields);
  }

  async create(data: any, clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new Error('User not found');
    }

    const { customFields, ...rest } = data;

    const validatedCustomFields = await this.buildCustomFields(
      rest.category,
      customFields,
    );

    return this.businessModel.create({
      ...rest,
      customFields: validatedCustomFields,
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
    const { customFields, ...rest } = data;

    let validatedCustomFields: Record<string, any> | undefined;

    if (customFields) {
      const existing = await this.businessModel.findById(id);

      if (!existing) {
        throw new NotFoundException('Business not found');
      }

      const categoryId = rest.category ?? existing.category.toString();

      validatedCustomFields = await this.buildCustomFields(
        categoryId,
        customFields,
      );
    }

    return this.businessModel.findByIdAndUpdate(
      id,
      {
        ...rest,
        ...(validatedCustomFields
          ? { customFields: validatedCustomFields }
          : {}),
      },
      {
        new: true,
      },
    );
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

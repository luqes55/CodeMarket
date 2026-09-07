import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Product } from './schemas/product.schema';
import { BusinessesService } from '../business/business.service';
import { CategoriesService } from '../categories/category.service';
import { validateCustomFields } from '../common/utils/validate-custom-fields.util';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';


@Injectable()
export class ProductsService {

  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,

    private readonly businessesService: BusinessesService,
    private readonly categoriesService: CategoriesService,
  ) {}


  private async validateOwnership(
    productId: string,
    clerkId: string,
  ) {

    const product = await this.productModel
      .findById(productId);


    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }


    const business =
      await this.businessesService
        .findOwnerBusiness(
          product.business.toString(),
          clerkId,
        );


    if (!business) {
      throw new ForbiddenException(
        'You are not the owner of this product',
      );
    }


    return { product, business };
  }


  private async buildCustomFields(
    businessCategoryId: string,
    rawCustomFields: Record<string, any> = {},
  ) {
    const category = await this.categoriesService.findById(
      businessCategoryId,
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return validateCustomFields(category.itemFields, rawCustomFields);
  }


  async create(
    data: CreateProductDto,
    clerkId: string,
  ) {

    const business =
      await this.businessesService
        .findOwnerBusiness(
          data.business,
          clerkId,
        );


    if (!business) {
      throw new NotFoundException(
        'Business does not belong to user',
      );
    }

    const { customFields, ...rest } = data;

    const validatedCustomFields = await this.buildCustomFields(
      business.category.toString(),
      customFields,
    );


    return this.productModel.create({
      ...rest,
      customFields: validatedCustomFields,
      business: business._id,
    });
  }



  findAll() {

    return this.productModel
      .find()
      .populate('business');

  }



  async findByBusiness(
    businessId: string,
  ) {

    return this.productModel.find({
      business: businessId,
      active: true,
    });

  }



  async update(
    id: string,
    data: UpdateProductDto,
    clerkId: string,
  ) {

    const { business } = await this.validateOwnership(
      id,
      clerkId,
    );

    const { customFields, ...rest } = data;

    let validatedCustomFields: Record<string, any> | undefined;

    if (customFields) {
      validatedCustomFields = await this.buildCustomFields(
        business.category.toString(),
        customFields,
      );
    }


    return this.productModel
      .findByIdAndUpdate(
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



  async remove(
    id: string,
    clerkId: string,
  ) {

    await this.validateOwnership(
      id,
      clerkId,
    );


    return this.productModel
      .findByIdAndDelete(id);

  }

}


import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  Product,
  ProductType,
} from './schemas/product.schema';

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
    const product = await this.productModel.findById(productId);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const business = await this.businessesService.findOwnerBusiness(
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

  private async getBusinessCategory(businessCategoryId: string) {
    const category = await this.categoriesService.findById(
      businessCategoryId,
    );

    if (!category || category.active === false) {
      throw new NotFoundException(
        'Business category not found or inactive',
      );
    }

    return category;
  }

  private resolveProductType(
    modules: string[],
    requestedType?: ProductType,
  ): ProductType {
    const supportsCatalog = modules.includes('CATALOG');
    const supportsMenu = modules.includes('MENU');

    const allowedTypes: ProductType[] = [];

    if (supportsCatalog) {
      allowedTypes.push('PRODUCT');
    }

    if (supportsMenu) {
      allowedTypes.push('MENU_ITEM');
    }

    if (allowedTypes.length === 0) {
      throw new BadRequestException(
        'This business category does not support products or menu items',
      );
    }

    if (requestedType) {
      if (!allowedTypes.includes(requestedType)) {
        throw new BadRequestException(
          `The type ${requestedType} is not allowed for this business category`,
        );
      }

      return requestedType;
    }

    if (allowedTypes.length === 1) {
      return allowedTypes[0];
    }

    throw new BadRequestException(
      'You must specify whether this item is a PRODUCT or a MENU_ITEM',
    );
  }

  private async buildCustomFields(
    businessCategoryId: string,
    rawCustomFields: Record<string, any> = {},
  ) {
    const category = await this.getBusinessCategory(
      businessCategoryId,
    );

    return validateCustomFields(
      category.itemFields,
      rawCustomFields,
    );
  }

  async create(data: CreateProductDto, clerkId: string) {
    const business = await this.businessesService.findOwnerBusiness(
      data.business,
      clerkId,
    );

    if (!business) {
      throw new ForbiddenException(
        'Business does not belong to user',
      );
    }

    const category = await this.getBusinessCategory(
      business.category.toString(),
    );

    const type = this.resolveProductType(
      category.modules ?? [],
      data.type,
    );

    const { customFields, ...rest } = data;

    const validatedCustomFields = validateCustomFields(
      category.itemFields,
      customFields ?? {},
    );

    return this.productModel.create({
      ...rest,
      type,
      image: data.image ?? data.images?.[0],
      images: data.images?.length
        ? data.images
        : data.image
          ? [data.image]
          : [],
      customFields: validatedCustomFields,
      business: business._id,
    });
  }

  findAll() {
    return this.productModel.find().populate('business');
  }

  // Consulta pública: solo devuelve artículos activos.
  async findByBusiness(businessId: string) {
    return this.productModel
      .find({
        business: businessId,
        active: true,
      })
      .sort({ createdAt: -1 });
  }

  // Feed público: productos activos de negocios activos, con el negocio completo.
  async findFeed(limit = 10) {
    const size = Math.min(Math.max(Number(limit) || 10, 1), 30);

    const products = await this.productModel
      .find({ active: true })
      .sort({ createdAt: -1 })
      .limit(size)
      .populate({
        path: 'business',
        select: 'name logo image coverImage active',
        match: { active: { $ne: false } },
      })
      .lean();

    // Si el negocio está inactivo, el populate lo deja en null: se descarta.
    return products.filter((product) => !!product.business);
  }

  // Consulta administrativa: incluye artículos activos e inactivos.
  async findForBusinessManagement(
    businessId: string,
    clerkId: string,
  ) {
    const business = await this.businessesService.findOwnerBusiness(
      businessId,
      clerkId,
    );

    if (!business) {
      throw new ForbiddenException(
        'You are not the owner of this business',
      );
    }

    return this.productModel
      .find({ business: business._id })
      .sort({ createdAt: -1 });
  }

  async update(
    id: string,
    data: UpdateProductDto,
    clerkId: string,
  ) {
    const { product, business } = await this.validateOwnership(
      id,
      clerkId,
    );

    const category = await this.getBusinessCategory(
      business.category.toString(),
    );

    // Compatibilidad con registros antiguos sin el campo type.
    const currentType: ProductType =
      product.type === 'MENU_ITEM' ? 'MENU_ITEM' : 'PRODUCT';

    const requestedType = data.type ?? currentType;

    const validatedType = this.resolveProductType(
      category.modules ?? [],
      requestedType,
    );

    const { customFields, ...rest } = data;

    const updateData: Record<string, any> = {
      ...rest,
      type: validatedType,
    };

    if (customFields !== undefined) {
      updateData.customFields = validateCustomFields(
        category.itemFields,
        customFields,
      );
    }

    // Mantener image e images sincronizadas cuando se actualizan.
    if (data.images !== undefined) {
      updateData.image = data.images[0] ?? data.image;
    } else if (data.image !== undefined) {
      updateData.images = data.image ? [data.image] : [];
    }

    return this.productModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    );
  }

  async remove(id: string, clerkId: string) {
    await this.validateOwnership(id, clerkId);

    // Desactivación lógica: no elimina definitivamente el artículo.
    return this.productModel.findByIdAndUpdate(
      id,
      { $set: { active: false } },
      { new: true },
    );
  }
}

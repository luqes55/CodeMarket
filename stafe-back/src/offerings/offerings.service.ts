
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  BusinessOffering,
  OfferingType,
} from './schemas/business-offering.schema';
import { CreateOfferingDto } from './dto/create-offering.dto';
import { UpdateOfferingDto } from './dto/update-offering.dto';

import { BusinessesService } from '../business/business.service';
import { CategoriesService } from '../categories/category.service';
import { validateCustomFields } from '../common/utils/validate-custom-fields.util';

@Injectable()
export class OfferingsService {
  constructor(
    @InjectModel(BusinessOffering.name)
    private readonly offeringModel: Model<BusinessOffering>,

    private readonly businessesService: BusinessesService,
    private readonly categoriesService: CategoriesService,
  ) {}

  private getRequiredModule(type: OfferingType): string {
    const modules: Record<OfferingType, string> = {
      PRODUCT: 'CATALOG',
      MENU_ITEM: 'MENU',
      SERVICE: 'SERVICES',
      ROOM: 'ROOMS',
      EXPERIENCE: 'EXPERIENCES',
    };

    return modules[type];
  }
  
  async findActiveForFeed(limit = 10) {
    const safeLimit = Math.min(
      Math.max(limit, 1),
      30,
    );

    const offerings = await this.offeringModel
      .find({ active: true })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .populate({
        path: 'business',
        select: 'name description image active',
      })
      .lean()
      .exec();

    return offerings.filter(
      (offering: any) =>
        offering.business?.active === true,
    );
  }

  private async getBusinessCategory(businessId: string) {
    const business = await this.businessesService.findById(businessId);

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    const categoryValue = business.category as unknown;

    const categoryId =
      categoryValue !== null &&
      typeof categoryValue === 'object' &&
      '_id' in categoryValue
        ? String((categoryValue as { _id: unknown })._id)
        : String(categoryValue);

    const category = await this.categoriesService.findById(categoryId);

    if (!category) {
      throw new NotFoundException('Business category not found');
    }

    return category;
  }

  private async validateOfferingType(
    businessId: string,
    type: OfferingType,
  ) {
    const category = await this.getBusinessCategory(businessId);
    const requiredModule = this.getRequiredModule(type);
    const enabledModules = category.modules ?? [];

    if (!enabledModules.includes(requiredModule as any)) {
      throw new BadRequestException(
        `This business category does not support ${type}`,
      );
    }

    return category;
  }

  async create(
    businessId: string,
    clerkId: string,
    dto: CreateOfferingDto,
  ) {
    const business = await this.businessesService.findOwnerBusiness(
      businessId,
      clerkId,
    );

    if (!business) {
      throw new NotFoundException(
        'Business not found or you are not its owner',
      );
    }

    const category = await this.validateOfferingType(
      businessId,
      dto.type as OfferingType,
    );

    const attributes = validateCustomFields(
      category.itemFields,
      dto.attributes ?? {},
    );

    return this.offeringModel.create({
      ...dto,
      attributes,
      business: business._id,
    });
  }

  async findActiveByBusiness(businessId: string) {
    const business = await this.businessesService.findById(businessId);

    if (!business || !business.active) {
      throw new NotFoundException('Business not found');
    }

    return this.offeringModel
      .find({
        business: business._id,
        active: true,
      })
      .sort({ createdAt: -1 });
  }

  async findOneByBusiness(
    businessId: string,
    offeringId: string,
  ) {
    const offering = await this.offeringModel.findOne({
      _id: offeringId,
      business: businessId,
      active: true,
    });

    if (!offering) {
      throw new NotFoundException('Offering not found');
    }

    return offering;
  }

  async update(
    businessId: string,
    offeringId: string,
    clerkId: string,
    dto: UpdateOfferingDto,
  ) {
    const business = await this.businessesService.findOwnerBusiness(
      businessId,
      clerkId,
    );

    if (!business) {
      throw new NotFoundException(
        'Business not found or you are not its owner',
      );
    }

    const offering = await this.offeringModel.findOne({
      _id: offeringId,
      business: business._id,
    });

    if (!offering) {
      throw new NotFoundException('Offering not found');
    }

    const nextType = (dto.type ?? offering.type) as OfferingType;

    const category = await this.validateOfferingType(
      businessId,
      nextType,
    );

    let attributes = offering.attributes;

    if (dto.attributes !== undefined) {
      attributes = validateCustomFields(
        category.itemFields,
        dto.attributes,
      );
    }

    return this.offeringModel.findByIdAndUpdate(
      offeringId,
      {
        ...dto,
        type: nextType,
        attributes,
      },
      {
        new: true,
        runValidators: true,
      },
    );
  }

  async remove(
    businessId: string,
    offeringId: string,
    clerkId: string,
  ) {
    const business = await this.businessesService.findOwnerBusiness(
      businessId,
      clerkId,
    );

    if (!business) {
      throw new NotFoundException(
        'Business not found or you are not its owner',
      );
    }

    const offering = await this.offeringModel.findOneAndUpdate(
      {
        _id: offeringId,
        business: business._id,
      },
      { active: false },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!offering) {
      throw new NotFoundException('Offering not found');
    }

    return offering;
  }
}

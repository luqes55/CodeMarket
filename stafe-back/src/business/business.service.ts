
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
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

    return validateCustomFields(
      category.businessFields,
      rawCustomFields,
    );
  }

  /**
   * Crea un negocio y guarda su horario de atención,
   * si fue proporcionado.
   */
  async create(data: any, clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { customFields, ...rest } = data;

    const validatedCustomFields = await this.buildCustomFields(
      rest.category,
      customFields,
    );

    return this.businessModel.create({
      ...rest,
      name: rest.name?.trim(),
      customFields: validatedCustomFields,
      businessHours: rest.businessHours ?? [],
      owner: user._id,
    });
  }

  /**
   * Devuelve los negocios activos.
   */
  findAll() {
    return this.businessModel
      .find({ active: true })
      .populate('category')
      .populate('owner');
  }

  /**
   * Busca un negocio por su ID.
   */
  async findById(id: string) {
    const business = await this.businessModel
      .findById(id)
      .populate('category')
      .populate('owner');

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return business;
  }

  /**
   * Busca un negocio activo por su nombre exacto,
   * ignorando mayúsculas y minúsculas.
   */
  async findByName(name: string) {
    const normalizedName = name?.trim();

    if (!normalizedName) {
      throw new NotFoundException('Business not found');
    }

    // Escapa los caracteres especiales para que el nombre
    // se interprete literalmente en la expresión regular.
    const escapedName = normalizedName.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&',
    );

    const matches = await this.businessModel
      .find({
        name: {
          $regex: `^${escapedName}$`,
          $options: 'i',
        },
        active: true,
      })
      .populate('category')
      .populate('owner')
      .limit(2);

    if (matches.length === 0) {
      throw new NotFoundException('Business not found');
    }

    if (matches.length > 1) {
      throw new ConflictException(
        'There are multiple active businesses with this name.',
      );
    }

    return matches[0];
  }

  /**
   * Devuelve los negocios del usuario autenticado.
   */
  async findByOwner(clerkId: string) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.businessModel
      .find({ owner: user._id })
      .populate('category');
  }

  /**
   * Actualiza un negocio y conserva los campos que no se envíen.
   */
  async update(
    id: string,
    data: any,
    clerkId: string,
  ) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.businessModel.findById(id);

    if (!existing) {
      throw new NotFoundException('Business not found');
    }

    // Solo el propietario puede modificar el negocio.
    if (existing.owner.toString() !== user._id.toString()) {
      throw new ForbiddenException(
        'You are not allowed to update this business',
      );
    }

    const { customFields, ...rest } = data;

    let validatedCustomFields:
      | Record<string, any>
      | undefined;

    // Valida los campos dinámicos únicamente si se enviaron.
    if (customFields !== undefined) {
      const categoryId =
        rest.category ?? existing.category.toString();

      validatedCustomFields = await this.buildCustomFields(
        categoryId,
        customFields,
      );
    }

    const updateData: Record<string, any> = {
      ...rest,
    };

    if (rest.name !== undefined) {
      updateData.name = rest.name.trim();
    }

    if (validatedCustomFields !== undefined) {
      updateData.customFields = validatedCustomFields;
    }

    // businessHours se actualiza únicamente cuando se envía.
    // Si se omite, el horario existente se conserva.
    return this.businessModel.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );
  }

  /**
   * Busca un negocio verificando que pertenezca al propietario.
   */
  async findOwnerBusiness(
    businessId: string,
    clerkId: string,
  ) {
    const user = await this.usersService.findByClerkId(clerkId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const business = await this.businessModel.findOne({
      _id: businessId,
      owner: user._id,
    });

    if (!business) {
      throw new NotFoundException(
        'Business not found or you are not the owner',
      );
    }

    return business;
  }
}

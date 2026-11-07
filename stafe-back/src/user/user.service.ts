
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './schemas/user.schemas';
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { randomUUID } from 'crypto';
import { ClerkService } from '../clerk/clerk.service';
import { ImagesService } from '../images/images.service';

@Injectable()
export class UsersService {

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,

    private readonly clerkService: ClerkService,

    private readonly imagesService: ImagesService,
  ) {}

  private generateUsernameBase(
    name?: string,
  ): string {
    const base = (name || 'usuario')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    return base || 'usuario';
  }

  private async generateUniqueUsername(
    name?: string,
  ): Promise<string> {
    const base =
      this.generateUsernameBase(name);

    let username = base;
    let counter = 2;

    while (
      await this.userModel.exists({
        username,
      })
    ) {
      username = `${base}-${counter}`;
      counter++;
    }

    return username;
  }

  async createAdminUser(data: {
    name: string;
    email: string;
    phone?: string;
    role: string;
  }) {
    const existingUser =
      await this.userModel.findOne({
        email: data.email,
      });

    if (existingUser) {
      throw new ConflictException(
        'Ya existe un usuario con este correo.',
      );
    }

    const [firstName, ...lastNameParts] =
      data.name.trim().split(' ');

    const lastName =
      lastNameParts.join(' ') || undefined;

    let clerkUser;

    try {
      const temporaryPassword =
        `${randomUUID()}Aa1!`;

      clerkUser =
        await this.clerkService.createUser({
          email: data.email,
          firstName,
          lastName,
          password: temporaryPassword,
        });
    } catch (error) {
      console.error(
        'Error creando usuario en Clerk:',
        error,
      );

      throw new InternalServerErrorException(
        'No fue posible crear el usuario en Clerk.',
      );
    }

    try {
      const username =
        await this.generateUniqueUsername(
          data.name,
        );

      const mongoUser =
        await this.userModel.create({
          clerkId: clerkUser.id,
          username,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role,
        });

      return mongoUser;
    } catch (error) {
      console.error(
        'Error creando usuario en MongoDB:',
        error,
      );

      /*
       * Importante:
       * Clerk ya creó el usuario pero MongoDB falló.
       *
       * No dejamos que el error pase silenciosamente.
       * Más adelante podemos implementar compensación
       * eliminando el usuario de Clerk.
       */

      throw new InternalServerErrorException(
        'El usuario fue creado en Clerk, pero no fue posible crear su perfil.',
      );
    }
  }

  create(data: Partial<User>) {
    return this.userModel.create(data);
  }

  findByClerkId(clerkId: string) {
    return this.userModel.findOne({
      clerkId,
    });
  }


  async findPublicProfile(username: string) {
    const user = await this.userModel
      .findOne({
        username: username.toLowerCase().trim(),
      })
      .select(
        '_id username name email phone role isVerified avatar coverImage createdAt',
      )
      .populate('avatar')
      .populate('coverImage');

    if (!user) {
      throw new NotFoundException(
        'Usuario no encontrado.',
      );
    }

    return user;
  }

  async updateAvatar(
    clerkId: string,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Debe seleccionar una imagen.',
      );
    }

    const user =
      await this.userModel.findOne({
        clerkId,
      });

    if (!user) {
      throw new NotFoundException(
        'Usuario no encontrado.',
      );
    }

    const oldAvatarId = user.avatar;

    const image =
      await this.imagesService.uploadForUser(
        file,
        'users/avatars',
        user._id,
      );

    try {
      user.avatar = image._id;

      await user.save();
    } catch (error) {
      await this.imagesService.remove(
        image._id.toString(),
      );

      throw error;
    }

    if (oldAvatarId) {
      await this.imagesService.removeForOwner(
        oldAvatarId.toString(),
        user._id,
      );
    }

    return this.userModel
      .findById(user._id)
      .populate('avatar')
      .populate('coverImage');
  }

  async updateCoverImage(
    clerkId: string,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Debe seleccionar una imagen.',
      );
    }

    const user =
      await this.userModel.findOne({
        clerkId,
      });

    if (!user) {
      throw new NotFoundException(
        'Usuario no encontrado.',
      );
    }

    const oldCoverImageId =
      user.coverImage;

    const image =
      await this.imagesService.uploadForUser(
        file,
        'users/covers',
        user._id,
      );

    try {
      user.coverImage = image._id;

      await user.save();
    } catch (error) {
      await this.imagesService.remove(
        image._id.toString(),
      );

      throw error;
    }

    if (oldCoverImageId) {
      await this.imagesService.removeForOwner(
        oldCoverImageId.toString(),
        user._id,
      );
    }

    return this.userModel
      .findById(user._id)
      .populate('avatar')
      .populate('coverImage');
  }

  findById(id: string) {
    return this.userModel.findById(id);
  }

  findAll() {
    return this.userModel.find();
  }
  
  async updateVerification(
    id: string,
    isVerified: boolean,
  ) {
    const user =
      await this.userModel.findByIdAndUpdate(
        id,
        { isVerified },
        {
          new: true,
        },
      );

    if (!user) {
      throw new NotFoundException(
        'Usuario no encontrado.',
      );
    }

    return user;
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

  async delete(id: string) {
    const user =
      await this.userModel.findById(id);

    if (!user) {
      throw new NotFoundException(
        'Usuario no encontrado.',
      );
    }

    if (user.clerkId) {
      try {
        await this.clerkService.deleteUser(
          user.clerkId,
        );
      } catch (error) {
        console.error(
          'Error eliminando usuario en Clerk:',
          error,
        );

        throw new InternalServerErrorException(
          'No fue posible eliminar el usuario de Clerk.',
        );
      }
    }

    await this.userModel.findByIdAndDelete(id);

    return {
      message:
        'Usuario eliminado correctamente.',
    };
  }

  async findOrCreate(data: {
    clerkId: string;
    email?: string;
    name?: string;
    phone?: string;
  }) {
    const existingUser =
      await this.userModel.findOne({
        clerkId: data.clerkId,
      });

    if (existingUser) {
      let changed = false;

      /*
       * Si el usuario ya existe pero todavía
       * no tiene username, se genera automáticamente.
       */
      if (!existingUser.username) {
        existingUser.username =
          await this.generateUniqueUsername(
            existingUser.name ||
              data.name,
          );

        changed = true;
      }

      if (
        !existingUser.name &&
        data.name
      ) {
        existingUser.name = data.name;
        changed = true;
      }

      if (
        !existingUser.email &&
        data.email
      ) {
        existingUser.email = data.email;
        changed = true;
      }

      if (
        !existingUser.phone &&
        data.phone
      ) {
        existingUser.phone = data.phone;
        changed = true;
      }

      if (changed) {
        await existingUser.save();
      }

      return this.userModel
        .findById(existingUser._id)
        .populate('avatar')
        .populate('coverImage');
    }

    /*
     * Usuario nuevo:
     * generamos su username antes de crearlo.
     */
    const username =
      await this.generateUniqueUsername(
        data.name,
      );

    const newUser =
      await this.userModel.create({
        clerkId: data.clerkId,
        username,
        name: data.name,
        email: data.email,
        phone: data.phone,
      });

    return this.userModel
      .findById(newUser._id)
      .populate('avatar')
      .populate('coverImage');
  }

  async syncFromClerk(data: any) {
    const email =
      data.email_addresses?.find(
        (email: any) =>
          email.id ===
          data.primary_email_address_id,
      )?.email_address;

    const phone =
      data.phone_numbers?.find(
        (phone: any) =>
          phone.id ===
          data.primary_phone_number_id,
      )?.phone_number;

    const name = [
      data.first_name,
      data.last_name,
    ]
      .filter(Boolean)
      .join(' ');

    /*
     * Primero buscamos al usuario para evitar
     * generar un username nuevo cada vez que
     * Clerk sincroniza sus datos.
     */
    const existingUser =
      await this.userModel.findOne({
        clerkId: data.id,
      });

    const username =
      existingUser?.username ||
      await this.generateUniqueUsername(
        name,
      );

    return this.userModel.findOneAndUpdate(
      {
        clerkId: data.id,
      },
      {
        clerkId: data.id,
        username,
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
      },
      {
        returnDocument: 'after',
        upsert: true,
      },
    );
  }

  async deleteByClerkId(
    clerkId: string,
  ) {
    return this.userModel.findOneAndDelete({
      clerkId,
    });
  }

  async testInvitation(
    email: string,
  ) {
    try {
      const invitation =
        await this.clerkService.createInvitation(
          email,
        );

      return {
        success: true,
        message:
          'Invitación enviada correctamente.',
        invitationId: invitation.id,
        email: invitation.emailAddress,
      };
    } catch (error) {
      console.error(
        'Error enviando invitación:',
        error,
      );

      throw error;
    }
  }
}


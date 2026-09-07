
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './schemas/user.schemas';
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

import { ClerkService } from '../clerk/clerk.service';

@Injectable()
export class UsersService {

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,

    private readonly clerkService: ClerkService,
  ) {}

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
      const mongoUser =
        await this.userModel.create({
          clerkId: clerkUser.id,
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


  async delete(id: string) {
    const user = await this.userModel.findById(id);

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
      message: 'Usuario eliminado correctamente.',
    };
  }

  async findOrCreate(data: {
    clerkId: string;
    email?: string;
    name?: string;
    phone?: string;
  }) {
    const existingUser = await this.userModel.findOne({
      clerkId: data.clerkId,
    });

    if (existingUser) {
      let changed = false;

      if (!existingUser.name && data.name) {
        existingUser.name = data.name;
        changed = true;
      }

      if (!existingUser.email && data.email) {
        existingUser.email = data.email;
        changed = true;
      }

      if (!existingUser.phone && data.phone) {
        existingUser.phone = data.phone;
        changed = true;
      }

      if (changed) {
        await existingUser.save();
      }

      return existingUser;
    }

    return this.userModel.create({
      clerkId: data.clerkId,
      name: data.name,
      email: data.email,
      phone: data.phone,
    });
  }

  async syncFromClerk(data: any) {
    const email =
      data.email_addresses?.find(
        (email: any) =>
          email.id === data.primary_email_address_id,
      )?.email_address;

    const phone =
      data.phone_numbers?.find(
        (phone: any) =>
          phone.id === data.primary_phone_number_id,
      )?.phone_number;

    const name = [
      data.first_name,
      data.last_name,
    ]
      .filter(Boolean)
      .join(' ');

    return this.userModel.findOneAndUpdate(
      {
        clerkId: data.id,
      },
      {
        clerkId: data.id,
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
      },
      {
        new: true,
        upsert: true,
      },
    );
  }

  async deleteByClerkId(clerkId: string) {
    return this.userModel.findOneAndDelete({
      clerkId,
    });
  }

  async testInvitation(email: string) {
    try {
      const invitation =
        await this.clerkService.createInvitation(
          email,
        );

      return {
        success: true,
        message: 'Invitación enviada correctamente.',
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
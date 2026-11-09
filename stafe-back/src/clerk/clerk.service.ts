
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createClerkClient,
  verifyToken,
} from '@clerk/backend';

@Injectable()
export class ClerkService {
  private readonly clerk;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const secretKey =
      this.configService.get<string>('CLERK_SECRET_KEY');

    if (!secretKey) {
      throw new Error(
        'La variable CLERK_SECRET_KEY no está configurada.',
      );
    }

    this.clerk = createClerkClient({ secretKey });
  }

  async verifyToken(token: string) {
    const secretKey =
      this.configService.get<string>('CLERK_SECRET_KEY');

    if (!secretKey) {
      throw new Error(
        'La variable CLERK_SECRET_KEY no está configurada.',
      );
    }

    return verifyToken(token, { secretKey });
  }

  async getUser(clerkId: string) {
    return this.clerk.users.getUser(clerkId);
  }

  
  async createUser(data: {
    email: string;
    firstName?: string;
    lastName?: string;
    username: string;
    password?: string;
  }) {
    const baseUsername = data.username
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/[-_]{2,}/g, '-')
      .replace(/^[-_]+|[-_]+$/g, '') || 'usuario';

    for (let attempt = 1; attempt <= 20; attempt++) {
      const suffix = attempt === 1 ? '' : `-${attempt}`;
      const username =
        `${baseUsername.slice(0, 64 - suffix.length)}${suffix}`;

      try {
        return await this.clerk.users.createUser({
          emailAddress: [data.email.trim().toLowerCase()],
          firstName: data.firstName,
          lastName: data.lastName,
          username,
          password: data.password,
        });
      } catch (error: unknown) {
        const clerkError = error as {
          errors?: Array<{
            code?: string;
            message?: string;
            longMessage?: string;
            meta?: {
              param_name?: string;
            };
          }>;
        };

        const usernameTaken = clerkError.errors?.some((item) => {
          const message =
            `${item.message ?? ''} ${item.longMessage ?? ''}`
              .toLowerCase();

          return (
            item.meta?.param_name === 'username' ||
            (
              item.code === 'form_identifier_exists' &&
              message.includes('username') &&
              message.includes('taken')
            )
          );
        });

        if (usernameTaken && attempt < 20) {
          continue;
        }

        console.error(
          'Clerk rechazó la creación del usuario:',
          error,
        );

        throw error;
      }
    }

    throw new Error(
      'No fue posible encontrar un nombre de usuario disponible.',
    );
  }


  async createInvitation(email: string) {
    return this.clerk.invitations.createInvitation({
      emailAddress: email,
      redirectUrl: 'http://localhost:3000/sign-up',
    });
  }

  async updateUser(
    clerkId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
    },
  ) {
    return this.clerk.users.updateUser(clerkId, {
      firstName: data.firstName,
      lastName: data.lastName,
    });
  }

  async deleteUser(clerkId: string) {
    return this.clerk.users.deleteUser(clerkId);
  }
}

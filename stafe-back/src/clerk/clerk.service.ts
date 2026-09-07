import { Injectable } from '@nestjs/common';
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
    this.clerk = createClerkClient({
      secretKey:
        this.configService.get<string>(
          'CLERK_SECRET_KEY',
        ),
    });
  }

  async verifyToken(token: string) {
    return await verifyToken(token, {
      secretKey:
        this.configService.get<string>(
          'CLERK_SECRET_KEY',
        ),
    });
  }

  async getUser(clerkId: string) {
    return this.clerk.users.getUser(clerkId);
  }

  async createUser(data: {
    email: string;
    firstName?: string;
    lastName?: string;
    password?: string;
  }) {
    return this.clerk.users.createUser({
      emailAddress: [data.email],
      firstName: data.firstName,
      lastName: data.lastName,
      password: data.password,
    });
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
    const user =
      await this.clerk.users.getUser(clerkId);

    if (data.firstName !== undefined) {
      user.firstName = data.firstName;
    }

    if (data.lastName !== undefined) {
      user.lastName = data.lastName;
    }

    return this.clerk.users.updateUser(
      clerkId,
      {
        firstName: data.firstName,
        lastName: data.lastName,
      },
    );
  }

  async deleteUser(clerkId: string) {
    return this.clerk.users.deleteUser(clerkId);
  }
}
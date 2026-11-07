import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { ClerkService } from './clerk.service';

@Injectable()
export class ClerkGuard implements CanActivate {
  constructor(
    private readonly clerkService: ClerkService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request =
      context.switchToHttp().getRequest();

    const authHeader =
      request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException(
        'Token missing',
      );
    }

    const token = authHeader.replace(
      'Bearer ',
      '',
    );

    try {

      const payload =
        await this.clerkService.verifyToken(token);

      const clerkUser =
        await this.clerkService.getUser(
          payload.sub,
        );

      request.user = {
        ...clerkUser,
        sub: payload.sub,
      };

      return true;
    } catch (error) {

      throw new UnauthorizedException(
        error instanceof Error
          ? error.message
          : 'Invalid token',
      );
    }
  }
}
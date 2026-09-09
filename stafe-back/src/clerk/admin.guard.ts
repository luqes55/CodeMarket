import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { UsersService } from '../user/user.service';

@Injectable()
export class AdminGuard implements CanActivate {

  constructor(
    private readonly usersService: UsersService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request =
      context.switchToHttp().getRequest();

    const clerkUser = request.user;

    if (!clerkUser?.id) {
      throw new UnauthorizedException(
        'User not authenticated',
      );
    }

    const user =
      await this.usersService.findByClerkId(
        clerkUser.id,
      );

    if (!user) {
      throw new UnauthorizedException(
        'User not found',
      );
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Admin access required',
      );
    }

    request.user = user;

    return true;
  }
}
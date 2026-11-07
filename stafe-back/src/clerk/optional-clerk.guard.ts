
import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { ClerkService } from './clerk.service';

@Injectable()
export class OptionalClerkGuard
  implements CanActivate
{
  constructor(
    private readonly clerkService: ClerkService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request =
      context.switchToHttp().getRequest<any>();

    const authorization =
      request.headers.authorization;

    // Sin token = visitante
    if (!authorization) {
      return true;
    }

    const token = authorization.replace(
      'Bearer ',
      '',
    );

    // Authorization vacío = visitante
    if (!token) {
      return true;
    }

    try {
      const payload =
        await this.clerkService.verifyToken(
          token,
        );

      const clerkUser =
        await this.clerkService.getUser(
          payload.sub,
        );

      request.user = {
        ...clerkUser,
        sub: payload.sub,
      };

      return true;
    } catch {
      // Token inválido:
      // se trata como visitante.
      return true;
    }
  }
}

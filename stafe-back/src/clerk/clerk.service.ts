import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';


@Injectable()
export class ClerkService {

  constructor(
    private readonly configService: ConfigService,
  ) {}


  async verifyToken(token: string) {

    return await verifyToken(token, {

      secretKey:
        this.configService.get(
          'CLERK_SECRET_KEY'
        ),

    });

  }

}
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UsersController } from './user.controller';
import { UsersService } from './user.service';
import { User, UserSchema } from './schemas/user.schemas';

import { ClerkModule } from '../clerk/clerk.module';
import { AdminGuard } from '../clerk/admin.guard';
import { ImagesModule } from '../images/images.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),

    ClerkModule,

    ImagesModule,
  ],

  controllers: [
    UsersController,
  ],

  providers: [
    UsersService,
    AdminGuard,
  ],

  exports: [
    UsersService,
  ],
})
export class UsersModule {}
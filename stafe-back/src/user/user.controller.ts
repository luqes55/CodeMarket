import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';

import { ApiBearerAuth } from '@nestjs/swagger';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';
import { AdminGuard } from '../clerk/admin.guard';
import { UsersService } from './user.service';

@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Get('me')
  @UseGuards(ClerkGuard)
  async me(@CurrentUser() user: any) {
    const email =
      user.emailAddresses?.find(
        (email: any) =>
          email.id === user.primaryEmailAddressId,
      )?.emailAddress;

    const phone =
      user.phoneNumbers?.find(
        (phone: any) =>
          phone.id === user.primaryPhoneNumberId,
      )?.phoneNumber;

    const name = [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(' ');

    return this.usersService.findOrCreate({
      clerkId: user.id,
      name,
      email,
      phone,
    });
  }

  @Put('me')
  @UseGuards(ClerkGuard)
  async updateMe(
    @CurrentUser() user: any,
    @Body() data: UpdateMyProfileDto,
  ) {
    const currentUser =
      await this.usersService.findByClerkId(user.id);

    if (!currentUser) {
      throw new Error('Usuario no encontrado.');
    }

    return this.usersService.update(
      currentUser._id.toString(),
      data,
    );
  }

  @Get()
  @UseGuards(ClerkGuard, AdminGuard)
  async findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @UseGuards(ClerkGuard, AdminGuard)
  async create(
    @Body() data: CreateUserDto,
  ) {
    return this.usersService.createAdminUser(data);
  }

  @Put(':id')
  @UseGuards(ClerkGuard, AdminGuard)
  async update(
    @Param('id') id: string,
    @Body() data: Partial<CreateUserDto>,
  ) {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(ClerkGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
}
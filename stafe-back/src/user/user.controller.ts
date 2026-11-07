import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMyProfileDto } from './dto/update-my-profile.dto';

import { ApiBearerAuth } from '@nestjs/swagger';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';
import { AdminGuard } from '../clerk/admin.guard';
import { UsersService } from './user.service';
import { UpdateVerificationDto } from './dto/update-verification.dto';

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

  @Get('public/:username') 
  async publicProfile( @Param('username') username: string, ) {
     return this.usersService.findPublicProfile( username, );
     }

  @Post('me/avatar')
  @UseGuards(ClerkGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
    }),
  )
  async updateAvatar(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.updateAvatar(
      user.id,
      file,
    );
  }

  @Post('me/cover')
  @UseGuards(ClerkGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
    }),
  )
  async updateCover(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.updateCoverImage(
      user.id,
      file,
    );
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

  @Put(':id/verification')
  @UseGuards(ClerkGuard, AdminGuard)
  async updateVerification(
    @Param('id') id: string,
    @Body() data: UpdateVerificationDto,
  ) {
    return this.usersService.updateVerification(
      id,
      data.isVerified,
    );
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
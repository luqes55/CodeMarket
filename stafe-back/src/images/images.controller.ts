import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  FileInterceptor,
} from '@nestjs/platform-express';

import {
  memoryStorage,
} from 'multer';

import { ImagesService } from './images.service';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';


@Controller('images')
export class ImagesController {

  constructor(
    private readonly imagesService: ImagesService,
  ) {}


  @Post('upload')
  @UseGuards(ClerkGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,

    @Body('folder') folder: string,

    @CurrentUser() user: any,
  ) {

    return this.imagesService.upload(
      file,
      folder,
      user.sub,
    );
  }



  @Get()
  findAll() {

    return this.imagesService.findAll();

  }



  @Get(':id')
  findOne(
    @Param('id') id: string,
  ) {

    return this.imagesService.findOne(id);

  }



  @Delete(':id')
  @UseGuards(ClerkGuard)
  remove(
    @Param('id') id: string,
  ) {

    return this.imagesService.remove(id);

  }

}
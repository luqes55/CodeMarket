import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { BusinessesService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@ApiBearerAuth()
@Controller('businesses')
export class BusinessesController {
  constructor(
    private readonly businessesService: BusinessesService,
  ) {}

  @Get()
  findAll() {
    return this.businessesService.findAll();
  }

  @Get('my-business')
  @UseGuards(ClerkGuard)
  myBusiness(@CurrentUser() user: any) {
    return this.businessesService.findByOwner(user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.businessesService.findById(id);
  }

  @Post()
  @UseGuards(ClerkGuard)
  create(
    @Body() dto: CreateBusinessDto,
    @CurrentUser() user: any,
  ) {
    return this.businessesService.create(dto, user.sub);
  }

  @Put(':id')
  @UseGuards(ClerkGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBusinessDto,
  ) {
    return this.businessesService.update(id, dto);
  }
}
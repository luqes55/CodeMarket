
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

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Post()
  @UseGuards(ClerkGuard)
  create(
    @Body() body: CreateProductDto,
    @CurrentUser() user: any,
  ) {
    return this.productsService.create(body, user.sub);
  }

  // Catálogo administrativo: productos activos e inactivos.
  @Get('business/:id/manage')
  @UseGuards(ClerkGuard)
  findForBusinessManagement(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.productsService.findForBusinessManagement(
      id,
      user.sub,
    );
  }

  // Catálogo público: solo productos activos.
  @Get('business/:id')
  findByBusiness(@Param('id') id: string) {
    return this.productsService.findByBusiness(id);
  }

  @Put(':id')
  @UseGuards(ClerkGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: any,
  ) {
    return this.productsService.update(id, dto, user.sub);
  }

  @Delete(':id')
  @UseGuards(ClerkGuard)
  remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.productsService.remove(id, user.sub);
  }
}

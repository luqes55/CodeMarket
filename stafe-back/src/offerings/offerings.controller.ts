
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { OfferingsService } from './offerings.service';
import { CreateOfferingDto } from './dto/create-offering.dto';
import { UpdateOfferingDto } from './dto/update-offering.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@ApiTags('Business Offerings')
@Controller('businesses/:businessId/offerings')
export class OfferingsController {
  constructor(
    private readonly offeringsService: OfferingsService,
  ) {}

  /**
   * Consulta pública del catálogo de un negocio.
   * No requiere iniciar sesión.
   */
  @Get()
  @ApiOperation({
    summary: 'Consultar el catálogo público de un negocio',
  })
  findAll(
    @Param('businessId') businessId: string,
  ) {
    return this.offeringsService.findAllByBusiness(
      businessId,
    );
  }

  /**
   * Consulta individual de un producto o servicio.
   */
  @Get(':offeringId')
  @ApiOperation({
    summary: 'Consultar un producto o servicio',
  })
  findOne(
    @Param('businessId') businessId: string,
    @Param('offeringId') offeringId: string,
  ) {
    return this.offeringsService.findOneByBusiness(
      businessId,
      offeringId,
    );
  }

  /**
   * Las operaciones de escritura siguen protegidas.
   */
  @Post()
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  create(
    @Param('businessId') businessId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateOfferingDto,
  ) {
    return this.offeringsService.create(
      businessId,
      user.sub,
      dto,
    );
  }

  @Patch(':offeringId')
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  update(
    @Param('businessId') businessId: string,
    @Param('offeringId') offeringId: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateOfferingDto,
  ) {
    return this.offeringsService.update(
      businessId,
      offeringId,
      user.sub,
      dto,
    );
  }

  @Delete(':offeringId')
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  remove(
    @Param('businessId') businessId: string,
    @Param('offeringId') offeringId: string,
    @CurrentUser() user: any,
  ) {
    return this.offeringsService.remove(
      businessId,
      offeringId,
      user.sub,
    );
  }
}

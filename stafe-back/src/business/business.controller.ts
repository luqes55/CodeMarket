
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { BusinessesService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@ApiTags('Businesses')
@Controller('businesses')
export class BusinessesController {
  constructor(
    private readonly businessesService: BusinessesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Consultar negocios activos',
  })
  findAll() {
    return this.businessesService.findAll();
  }

  @Get('my-business')
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Consultar los negocios del usuario autenticado',
  })
  myBusiness(@CurrentUser() user: any) {
    return this.businessesService.findByOwner(user.sub);
  }

  @Get('by-name/:name')
  @ApiOperation({
    summary: 'Consultar un negocio por su nombre exacto',
  })
  findByName(@Param('name') name: string) {
    return this.businessesService.findByName(name);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar un negocio por su ID',
    description:
      'Incluye los datos del negocio y el horario de atención, si está configurado.',
  })
  findOne(@Param('id') id: string) {
    return this.businessesService.findById(id);
  }

  @Post()
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Crear un negocio',
    description:
      'Permite registrar los datos del negocio y su horario de atención inicial.',
  })
  create(
    @Body() dto: CreateBusinessDto,
    @CurrentUser() user: any,
  ) {
    return this.businessesService.create(dto, user.sub);
  }

  @Put(':id')
  @UseGuards(ClerkGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Actualizar un negocio',
    description:
      'Permite modificar los datos del negocio, incluido su horario de atención.',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBusinessDto,
    @CurrentUser() user: any,
  ) {
    return this.businessesService.update(
      id,
      dto,
      user.sub,
    );
  }
}

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { VisitorService } from './visitor.service';
import { CreateVisitorDto } from './dto/create-visitor.dto';

@ApiTags('Visitors')
@Controller('visitors')
export class VisitorController {
  constructor(
    private readonly visitorService: VisitorService,
  ) {}

  @Post()
  async create(@Body() dto: CreateVisitorDto) {
    return this.visitorService.create(dto);
  }

  @Get(':visitorId')
  async findByVisitorId(
    @Param('visitorId') visitorId: string,
  ) {
    return this.visitorService.findByVisitorId(visitorId);
  }

  @Patch(':visitorId/seen')
  async updateLastSeen(
    @Param('visitorId') visitorId: string,
  ) {
    return this.visitorService.updateLastSeen(
      visitorId,
    );
  }
}
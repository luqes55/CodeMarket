
import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { SearchService } from './search.service';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Buscar personas, comercios y publicaciones',
  })
  @ApiQuery({
    name: 'q',
    required: true,
    description: 'Texto que se desea buscar',
  })
  async search(@Query('q') query?: string) {
    if (query && query.length > 100) {
      throw new BadRequestException(
        'La búsqueda no puede superar los 100 caracteres.',
      );
    }

    return this.searchService.search(query ?? '');
  }
}

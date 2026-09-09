import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post as HttpPost,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // GET /api/posts/feed?cursor=2024-06-01T00:00:00.000Z&limit=10
  @Get('feed')
  findFeed(
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findFeed(
      cursor,
      limit ? parseInt(limit, 10) : undefined,
    );
  }

  @Get('business/:businessId')
  findByBusiness(
    @Param('businessId') businessId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findByBusiness(
      businessId,
      cursor,
      limit ? parseInt(limit, 10) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @ApiBearerAuth()
  @HttpPost()
  @UseGuards(ClerkGuard)
  create(@Body() dto: CreatePostDto, @CurrentUser() user: any) {
    return this.postsService.create(dto, user.sub);
  }

  @ApiBearerAuth()
  @Put(':id')
  @UseGuards(ClerkGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @CurrentUser() user: any,
  ) {
    return this.postsService.update(id, dto, user.sub);
  }

  @ApiBearerAuth()
  @Delete(':id')
  @UseGuards(ClerkGuard)
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.postsService.remove(id, user.sub);
  }
}

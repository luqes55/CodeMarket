import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { LikesService } from './likes.service';
import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';

@ApiTags('Likes')
@Controller('posts/:postId/likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Get()
  findByPost(@Param('postId') postId: string) {
    return this.likesService.findByPost(postId);
  }

  @ApiBearerAuth()
  @Get('me')
  @UseGuards(ClerkGuard)
  hasLiked(@Param('postId') postId: string, @CurrentUser() user: any) {
    return this.likesService.hasLiked(postId, user.sub);
  }

  @ApiBearerAuth()
  @Post()
  @UseGuards(ClerkGuard)
  toggle(@Param('postId') postId: string, @CurrentUser() user: any) {
    return this.likesService.toggle(postId, user.sub);
  }
}

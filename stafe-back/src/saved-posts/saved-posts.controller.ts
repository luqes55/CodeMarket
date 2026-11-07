
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { SavedPostsService } from './saved-posts.service';

import { ClerkGuard } from '../clerk/clerk.guard';

@ApiTags('Saved Posts')
@ApiBearerAuth()
@Controller()
export class SavedPostsController {
  constructor(
    private readonly savedPostsService: SavedPostsService,
  ) {}

  @Post('posts/:postId/saved')
  @UseGuards(ClerkGuard)
  toggle(
    @Param('postId') postId: string,
    @Req() request: any,
  ) {
    return this.savedPostsService.toggle(
      postId,
      request.user.sub,
    );
  }

  @Get('posts/:postId/saved/me')
  @UseGuards(ClerkGuard)
  hasSaved(
    @Param('postId') postId: string,
    @Req() request: any,
  ) {
    return this.savedPostsService.hasSaved(
      postId,
      request.user.sub,
    );
  }

  @Get('users/me/saved-posts')
  @UseGuards(ClerkGuard)
  findMySavedPosts(
    @Req() request: any,
  ) {
    return this.savedPostsService.findByUser(
      request.user.sub,
    );
  }

  @Delete('posts/:postId/saved')
  @UseGuards(ClerkGuard)
  remove(
    @Param('postId') postId: string,
    @Req() request: any,
  ) {
    return this.savedPostsService.toggle(
      postId,
      request.user.sub,
    );
  }
}

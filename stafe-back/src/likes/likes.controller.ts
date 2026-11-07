
import {
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { LikesService } from './likes.service';

import { OptionalClerkGuard } from '../clerk/optional-clerk.guard';

@ApiTags('Likes')
@Controller('posts/:postId/likes')
export class LikesController {
  constructor(
    private readonly likesService: LikesService,
  ) {}

  @Get()
  findByPost(
    @Param('postId') postId: string,
  ) {
    return this.likesService.findByPost(
      postId,
    );
  }

  @ApiBearerAuth()
  @Get('me')
  @UseGuards(OptionalClerkGuard)
  hasLiked(
    @Param('postId') postId: string,
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId =
      request.user?.sub;

    return this.likesService.hasLiked(
      postId,
      clerkId,
      visitorId,
    );
  }

  @ApiBearerAuth()
  @Post()
  @UseGuards(OptionalClerkGuard)
  toggle(
    @Param('postId') postId: string,
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId =
      request.user?.sub;

    return this.likesService.toggle(
      postId,
      clerkId,
      visitorId,
    );
  }
}

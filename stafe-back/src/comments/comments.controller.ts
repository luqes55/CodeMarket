
import {
  Body,
  Controller,
  Delete,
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

import { CommentsService } from './comments.service';

import { CreateCommentDto } from './dto/create-comment.dto';

import { OptionalClerkGuard } from '../clerk/optional-clerk.guard';

@ApiTags('Comments')
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
  ) {}

  @Get()
  findByPost(
    @Param('postId') postId: string,
  ) {
    return this.commentsService.findByPost(
      postId,
    );
  }

  @ApiBearerAuth()
  @Post()
  @UseGuards(OptionalClerkGuard)
  create(
    @Param('postId') postId: string,
    @Body() dto: CreateCommentDto,
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId =
      request.user?.sub;

    return this.commentsService.create(
      postId,
      dto,
      clerkId,
      visitorId,
    );
  }

  @ApiBearerAuth()
  @Delete(':commentId')
  @UseGuards(OptionalClerkGuard)
  remove(
    @Param('commentId') commentId: string,
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId =
      request.user?.sub;

    return this.commentsService.remove(
      commentId,
      clerkId,
      visitorId,
    );
  }
}

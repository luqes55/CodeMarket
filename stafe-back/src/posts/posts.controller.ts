
import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post as HttpPost,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { ReactivatePromotionDto } from './dto/reactivate-promotion.dto';

import { ClerkGuard } from '../clerk/clerk.guard';
import { CurrentUser } from '../clerk/current-user.decorator';
import { OptionalClerkGuard } from '../clerk/optional-clerk.guard';
import { FeedService } from '../feed/feed.service';
import { FeedViewerService } from '../feed/feed-viewer.service';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly feedViewerService: FeedViewerService,
    private readonly feedService: FeedService,
  ) {}

  // GET /api/posts/feed?cursor=2024-06-01T00:00:00.000Z&limit=10
  @Get('feed')
  @UseGuards(OptionalClerkGuard)
  async findFeed(
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const clerkUser = request.user as
      | { id?: string }
      | undefined;

    const viewer =
      await this.feedViewerService.resolveViewer(
        clerkUser?.id,
        visitorId,
      );

    const parsedLimit = limit
      ? Number(limit)
      : 10;

    const requestedLimit =
      Math.min(
        Math.max(parsedLimit || 10, 1),
        50,
      );

    const candidateLimit =
      Math.min(
        requestedLimit * 3,
        50,
      );

    const result =
      await this.postsService.findFeed(
        cursor,
        candidateLimit,
      );

    /**
     * Obtiene las publicaciones que fueron
     * mostradas recientemente.
     */
    const recentlyExposed =
      await this.feedService.getRecentlyExposedPostIds(
        viewer,
      );

    /**
     * Separamos publicaciones nuevas de
     * publicaciones que debemos reutilizar.
     */
    const freshPosts =
      result.posts.filter(
        (post) =>
          !recentlyExposed.has(
            post._id.toString(),
          ),
      );

    const recentlySeenPosts =
      result.posts.filter(
        (post) =>
          recentlyExposed.has(
            post._id.toString(),
          ),
      );

    /**
     * Si necesitamos reutilizar publicaciones,
     * obtenemos cuándo fueron mostradas por
     * última vez.
     */
    const exposureDates =
      await this.feedService.getLastExposureDates(
        viewer,
        recentlySeenPosts.map(
          (post) =>
            post._id.toString(),
        ),
      );

    /**
     * Las publicaciones vistas más recientemente
     * quedan al final.
     *
     * Las que llevan más tiempo sin mostrarse
     * tienen prioridad.
     */
    recentlySeenPosts.sort(
      (a, b) => {
        const aDate =
          exposureDates.get(
            a._id.toString(),
          );

        const bDate =
          exposureDates.get(
            b._id.toString(),
          );

        if (!aDate && !bDate) {
          return 0;
        }

        if (!aDate) {
          return -1;
        }

        if (!bDate) {
          return 1;
        }

        return (
          aDate.getTime() -
          bDate.getTime()
        );
      },
    );

    /**
     * Primero contenido nuevo.
     * Después contenido reutilizado.
     */
    const feedPosts = [
      ...freshPosts,
      ...recentlySeenPosts,
    ].slice(
      0,
      requestedLimit,
    );

    /**
     * Registrar únicamente lo que realmente
     * se entregó al usuario.
     */
    await this.feedService.recordFeedExposures(
      viewer,
      feedPosts,
      'normal',
    );

    return {
      posts: feedPosts,
      nextCursor:
        result.nextCursor,
    };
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
      limit
        ? parseInt(limit, 10)
        : undefined,
    );
  }

  @Get('user/:userId')
  findByUser(
    @Param('userId') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findByUser(
      userId,
      cursor,
      limit
        ? parseInt(limit, 10)
        : undefined,
    );
  }

  /**
   * Publicaciones del usuario autenticado.
   *
   * Incluye publicaciones normales,
   * promociones activas y promociones vencidas.
   */
  @ApiBearerAuth()
  @Get('me')
  @UseGuards(ClerkGuard)
  findMyPosts(
    @CurrentUser() user: any,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findMyPosts(
      user.sub,
      cursor,
      limit
        ? parseInt(limit, 10)
        : undefined,
    );
  }

  @Get('promotions')
  @UseGuards(OptionalClerkGuard)
  findActivePromotions(
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findActivePromotions(
      Math.min(Math.max(Number(limit) || 6, 1), 20),
    );
  }

  @Get('discover')
  @UseGuards(OptionalClerkGuard)
  findDiscoverPosts(
    @Query('limit') limit?: string,
  ) {
    return this.postsService.findDiscoverPosts(
      Math.min(Math.max(Number(limit) || 12, 1), 30),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @ApiBearerAuth()
  @HttpPost()
  @UseGuards(ClerkGuard)
  create(
    @Body() dto: CreatePostDto,
    @CurrentUser() user: any,
  ) {
    return this.postsService.create(
      dto,
      user.sub,
    );
  }

  /**
   * Reactivar una promoción vencida.
   *
   * Requiere una nueva fecha de finalización.
   */
  @ApiBearerAuth()
  @HttpPost(':id/reactivate')
  @UseGuards(ClerkGuard)
  reactivatePromotion(
    @Param('id') id: string,
    @Body() dto: ReactivatePromotionDto,
    @CurrentUser() user: any,
  ) {
    return this.postsService.reactivatePromotion(
      id,
      dto.promotionEndsAt,
      user.sub,
    );
  }

  @ApiBearerAuth()
  @Put(':id')
  @UseGuards(ClerkGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @CurrentUser() user: any,
  ) {
    return this.postsService.update(
      id,
      dto,
      user.sub,
    );
  }

  @ApiBearerAuth()
  @Delete(':id')
  @UseGuards(ClerkGuard)
  remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.postsService.remove(
      id,
      user.sub,
    );
  }
}

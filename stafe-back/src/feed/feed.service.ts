import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  FeedExposure,
} from './schemas/feed-exposure.schema';

import {
  FeedViewer,
} from './types/feed-viewer.type';

const EXPOSURE_COOLDOWN_MINUTES = 30;

@Injectable()
export class FeedService {
  constructor(
    @InjectModel(FeedExposure.name)
    private readonly feedExposureModel: Model<FeedExposure>,
  ) {}

  /**
   * Verifica si una publicación fue mostrada
   * recientemente al viewer.
   */
  async hasRecentExposure(
    viewer: FeedViewer,
    postId: string,
    cooldownMinutes = EXPOSURE_COOLDOWN_MINUTES,
  ): Promise<boolean> {
    if (viewer.type === 'anonymous') {
      return false;
    }

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException(
        'Post ID inválido',
      );
    }

    const cooldownDate = new Date(
      Date.now() -
        cooldownMinutes * 60 * 1000,
    );

    const filter: Record<string, any> = {
      post: new Types.ObjectId(postId),
      shownAt: {
        $gte: cooldownDate,
      },
    };

    if (viewer.type === 'visitor') {
      filter.visitorId =
        viewer.visitorId;
    }

    if (viewer.type === 'user') {
      if (
        !Types.ObjectId.isValid(
          viewer.userId,
        )
      ) {
        throw new BadRequestException(
          'User ID inválido',
        );
      }

      filter.user =
        new Types.ObjectId(
          viewer.userId,
        );
    }

    const exposure =
      await this.feedExposureModel
        .findOne(filter)
        .select('_id')
        .lean();

    return !!exposure;
  }

  /**
     * Obtiene los IDs de publicaciones que el viewer
     * ya ha visto recientemente.
     */
  async getRecentlyExposedPostIds(
    viewer: FeedViewer,
    cooldownMinutes = EXPOSURE_COOLDOWN_MINUTES,
    ): Promise<Set<string>> {
    if (viewer.type === 'anonymous') {
        return new Set();
    }

    const cooldownDate = new Date(
        Date.now() -
        cooldownMinutes * 60 * 1000,
    );

    const filter: Record<string, any> = {
        shownAt: {
        $gte: cooldownDate,
        },
    };

    if (viewer.type === 'visitor') {
        filter.visitorId = viewer.visitorId;
    }

    if (viewer.type === 'user') {
        if (
        !Types.ObjectId.isValid(
            viewer.userId,
        )
        ) {
        throw new BadRequestException(
            'User ID inválido',
        );
        }

        filter.user =
        new Types.ObjectId(
            viewer.userId,
        );
    }

    const exposures =
        await this.feedExposureModel
        .find(filter)
        .select('post')
        .lean();

    return new Set(
        exposures.map(
        (exposure) =>
            exposure.post.toString(),
        ),
    );
    }

  /**
   * Obtiene las exposiciones de una
   * publicación para un viewer.
   */
  async getViewerExposure(
    viewer: FeedViewer,
    postId: string,
  ) {
    if (viewer.type === 'anonymous') {
      return [];
    }

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException(
        'Post ID inválido',
      );
    }

    if (viewer.type === 'visitor') {
      return this.feedExposureModel
        .find({
          post: new Types.ObjectId(postId),
          visitorId:
            viewer.visitorId,
        })
        .sort({
          shownAt: -1,
        })
        .lean();
    }

    if (
      !Types.ObjectId.isValid(
        viewer.userId,
      )
    ) {
      throw new BadRequestException(
        'User ID inválido',
      );
    }

    return this.feedExposureModel
      .find({
        post: new Types.ObjectId(postId),
        user: new Types.ObjectId(
          viewer.userId,
        ),
      })
      .sort({
        shownAt: -1,
      })
      .lean();
  }

    /**
   * Filtra publicaciones que fueron mostradas
   * recientemente al viewer.
   *
   * Los usuarios anónimos no tienen historial,
   * por lo que reciben todas las publicaciones.
   */
  async filterRecentlyExposed(
    viewer: FeedViewer,
    posts: Array<{
      _id: Types.ObjectId | string;
    }>,
    cooldownMinutes = EXPOSURE_COOLDOWN_MINUTES,
  ) {
    if (viewer.type === 'anonymous') {
      return posts;
    }

    const recentlyExposed =
      await this.getRecentlyExposedPostIds(
        viewer,
        cooldownMinutes,
      );

    return posts.filter(
      (post) => {
        const postId =
          post._id.toString();

        return !recentlyExposed.has(
          postId,
        );
      },
    );
  }

  async getLastExposureDates(
    viewer: FeedViewer,
    postIds: string[],
    ): Promise<Map<string, Date>> {
    const result = new Map<string, Date>();

    if (
        viewer.type === 'anonymous' ||
        postIds.length === 0
    ) {
        return result;
    }

    const validPostIds = postIds
        .filter((id) =>
        Types.ObjectId.isValid(id),
        )
        .map(
        (id) =>
            new Types.ObjectId(id),
        );

    if (validPostIds.length === 0) {
        return result;
    }

    const filter: Record<string, any> = {
        post: {
        $in: validPostIds,
        },
    };

    if (viewer.type === 'visitor') {
        filter.visitorId =
        viewer.visitorId;
    }

    if (viewer.type === 'user') {
        if (
        !Types.ObjectId.isValid(
            viewer.userId,
        )
        ) {
        throw new BadRequestException(
            'User ID inválido',
        );
        }

        filter.user =
        new Types.ObjectId(
            viewer.userId,
        );
    }

    const exposures =
        await this.feedExposureModel
        .find(filter)
        .select('post shownAt')
        .sort({
            shownAt: -1,
        })
        .lean();

    for (const exposure of exposures) {
        const postId =
        exposure.post.toString();

        /**
         * Como vienen ordenadas de más reciente
         * a más antigua, solo guardamos la primera
         * exposición encontrada para cada post.
         */
        if (!result.has(postId)) {
        result.set(
            postId,
            exposure.shownAt,
        );
        }
    }

    return result;
    }

  /**
   * Registra una exposición individual.
   */
  async recordExposure(
    viewer: FeedViewer,
    postId: string,
    position: number,
    reason:
      | 'normal'
      | 'promotion'
      | 'priority'
      | 'recommended' = 'normal',
  ) {
    if (viewer.type === 'anonymous') {
      return null;
    }

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException(
        'Post ID inválido',
      );
    }

    const exposureData: Partial<FeedExposure> = {
      post: new Types.ObjectId(postId),
      shownAt: new Date(),
      position,
      reason,
    };

    if (viewer.type === 'visitor') {
      exposureData.visitorId =
        viewer.visitorId;
    }

    if (viewer.type === 'user') {
      if (
        !Types.ObjectId.isValid(
          viewer.userId,
        )
      ) {
        throw new BadRequestException(
          'User ID inválido',
        );
      }

      exposureData.user =
        new Types.ObjectId(
          viewer.userId,
        );
    }

    return this.feedExposureModel.create(
      exposureData,
    );
  }

  /**
   * Registra las exposiciones del feed.
   */
  async recordFeedExposures(
    viewer: FeedViewer,
    posts: Array<{
      _id: Types.ObjectId | string;
    }>,
    reason:
      | 'normal'
      | 'promotion'
      | 'priority'
      | 'recommended' = 'normal',
  ) {
    if (viewer.type === 'anonymous') {
      return [];
    }

    const exposures = posts.map(
      (post, index) => {
        const exposure: Partial<FeedExposure> = {
          post:
            typeof post._id === 'string'
              ? new Types.ObjectId(
                  post._id,
                )
              : post._id,

          shownAt: new Date(),

          position: index + 1,

          reason,
        };

        if (viewer.type === 'visitor') {
          exposure.visitorId =
            viewer.visitorId;
        }

        if (viewer.type === 'user') {
          exposure.user =
            new Types.ObjectId(
              viewer.userId,
            );
        }

        return exposure;
      },
    );

    if (!exposures.length) {
      return [];
    }

    return this.feedExposureModel.insertMany(
      exposures,
    );
  }
}
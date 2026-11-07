import { Injectable } from '@nestjs/common';

import { VisitorService } from '../visitor/visitor.service';

import { FeedViewer } from './types/feed-viewer.type';
import { UsersService } from '../user/user.service';

@Injectable()
export class FeedViewerService {
  constructor(
    private readonly visitorService: VisitorService,
    private readonly usersService: UsersService,
  ) {}

  resolveAnonymous(): FeedViewer {
    return {
      type: 'anonymous',
    };
  }

  resolveVisitor(visitorId: string): FeedViewer {
    return {
      type: 'visitor',
      visitorId,
    };
  }

  resolveUser(userId: string): FeedViewer {
    return {
      type: 'user',
      userId,
    };
  }

  async resolveVisitorId(
    visitorId?: string,
  ): Promise<FeedViewer> {
    if (!visitorId) {
      return this.resolveAnonymous();
    }

    const visitor =
      await this.visitorService.findByVisitorId(
        visitorId,
      );

    if (!visitor) {
      return this.resolveAnonymous();
    }

    return this.resolveVisitor(
      visitor.visitorId,
    );
  }

  async resolveUserByClerkId(
    clerkId?: string,
  ): Promise<FeedViewer> {
    if (!clerkId) {
      return this.resolveAnonymous();
    }

    const user =
      await this.usersService.findByClerkId(
        clerkId,
      );

    if (!user) {
      return this.resolveAnonymous();
    }

    return this.resolveUser(
      user._id.toString(),
    );
  }

  async resolveViewer(
    clerkId?: string,
    visitorId?: string,
    ): Promise<FeedViewer> {
    if (clerkId) {
        const user =
        await this.resolveUserByClerkId(
            clerkId,
        );

        if (user.type === 'user') {
        return user;
        }
    }

    return this.resolveVisitorId(
        visitorId,
    );
    }
}
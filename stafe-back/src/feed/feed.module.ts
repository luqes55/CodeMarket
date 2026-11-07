import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  FeedExposure,
  FeedExposureSchema,
} from './schemas/feed-exposure.schema';

import { FeedViewerService } from './feed-viewer.service';
import { FeedService } from './feed.service';

import { VisitorModule } from '../visitor/visitor.module';
import { UsersModule } from '../user/user.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FeedExposure.name,
        schema: FeedExposureSchema,
      },
    ]),

    VisitorModule,
    UsersModule,
  ],

  providers: [
    FeedService,
    FeedViewerService,
  ],

  exports: [
    FeedService,
    FeedViewerService,
  ],
})
export class FeedModule {}
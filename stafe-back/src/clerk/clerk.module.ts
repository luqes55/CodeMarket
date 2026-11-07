import { Module } from '@nestjs/common';

import { ClerkService } from './clerk.service';
import { ClerkGuard } from './clerk.guard';
import { OptionalClerkGuard } from './optional-clerk.guard';


@Module({
  providers: [
    ClerkService,
    ClerkGuard,
    OptionalClerkGuard,
  ],

  exports: [
    ClerkService,
    ClerkGuard,
    OptionalClerkGuard,
  ],
})
export class ClerkModule {}
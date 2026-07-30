import { Module } from '@nestjs/common';

import { CategoriesModule } from '../categories/category.module';
import { CategoriesSeed } from './categories.seed';

@Module({
  imports: [
    CategoriesModule,
  ],
  providers: [
    CategoriesSeed,
  ],
  exports: [
    CategoriesSeed,
  ],
})
export class SeedsModule {}
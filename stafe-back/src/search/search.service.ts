
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from '../user/schemas/user.schemas';
import { Business } from '../business/schemas/business.schema';
import { Post } from '../posts/schemas/post.schema';
import { Category } from '../categories/schemas/category.schema';

const RESULT_LIMIT = 10;

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,

    @InjectModel(Business.name)
    private readonly businessModel: Model<Business>,

    @InjectModel(Post.name)
    private readonly postModel: Model<Post>,

    @InjectModel(Category.name)
    private readonly categoryModel: Model<Category>,
  ) {}

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async search(query: string) {
    const normalizedQuery = query?.trim() ?? '';

    if (normalizedQuery.length < 2) {
      return {
        query: normalizedQuery,
        people: [],
        categories: [],
        businesses: [],
        posts: [],
        promotions: [],
      };
    }

    const regex = new RegExp(this.escapeRegex(normalizedQuery), 'i');
    const now = new Date();

    // 1. Buscar categorías coincidentes.
    const categories = await this.categoryModel
      .find({
        active: true,
        $or: [
          { name: regex },
          { description: regex },
          { itemLabel: regex },
        ],
      })
      .select('_id name description itemLabel')
      .sort({ name: 1 })
      .limit(RESULT_LIMIT)
      .lean()
      .exec();

    // Utilizar directamente los IDs devueltos por MongoDB.
    const categoryIds = categories.map(
      (category) => String(category._id),
    );


    // 2. Buscar personas, comercios y publicaciones.
    const [people, businesses, posts, promotions] = await Promise.all([
      this.userModel
        .find({
          $or: [{ name: regex }, { username: regex }],
        })
        .select('_id username name isVerified avatar')
        .populate('avatar')
        .limit(RESULT_LIMIT)
        .lean()
        .exec(),

      this.businessModel
        .find({
          active: true,
          $or: [
            { name: regex },
            { description: regex },
            ...(categoryIds.length > 0
              ? [{ category: { $in: categoryIds } }]
              : []),
          ],
        })
        .select('_id name description address image category owner')
        .populate('category')
        .sort({ name: 1 })
        .limit(RESULT_LIMIT)
        .lean()
        .exec(),

      this.postModel
        .find({
          active: true,
          type: { $in: ['post', 'event'] },
          content: regex,
        })
        .select(
          '_id content type images authorModel author business createdAt likesCount commentsCount',
        )
        .populate('business')
        .populate({
          path: 'author',
          select: 'name username avatar image isVerified',
          populate: { path: 'avatar' },
        })
        .sort({ createdAt: -1 })
        .limit(RESULT_LIMIT)
        .lean()
        .exec(),

      this.postModel
        .find({
          active: true,
          type: 'promotion',
          promotionEndsAt: { $gt: now },
          content: regex,
        })
        .select(
          '_id content type images authorModel author business promotionEndsAt createdAt likesCount commentsCount',
        )
        .populate('business')
        .populate({
          path: 'author',
          select: 'name username avatar image isVerified',
          populate: { path: 'avatar' },
        })
        .sort({ createdAt: -1 })
        .limit(RESULT_LIMIT)
        .lean()
        .exec(),
    ]);

    return {
      query: normalizedQuery,
      people,
      categories,
      businesses,
      posts,
      promotions,
    };
  }
}

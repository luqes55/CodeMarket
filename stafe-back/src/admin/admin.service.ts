import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../user/schemas/user.schemas';
import { Business } from '../business/schemas/business.schema';
import { Product } from '../products/schemas/product.schema';
import { Category } from '../categories/schemas/category.schema';
import { Post } from '../posts/schemas/post.schema';
import { Comment } from '../comments/schemas/comment.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Business.name) private readonly businessModel: Model<Business>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
    @InjectModel(Post.name) private readonly postModel: Model<Post>,
    @InjectModel(Comment.name) private readonly commentModel: Model<Comment>,
  ) {}

  async dashboard() {
    const [users, businesses, products, categories, posts, comments, activeBusinesses, activeProducts] = await Promise.all([
      this.userModel.countDocuments(),
      this.businessModel.countDocuments(),
      this.productModel.countDocuments(),
      this.categoryModel.countDocuments(),
      this.postModel.countDocuments(),
      this.commentModel.countDocuments(),
      this.businessModel.countDocuments({ active: true }),
      this.productModel.countDocuments({ active: true }),
    ]);

    const [recentBusinesses, recentUsers, recentPosts] = await Promise.all([
      this.businessModel.find().sort({ createdAt: -1 }).limit(5).populate('owner', 'name email').populate('category', 'name').lean(),
      this.userModel.find().sort({ createdAt: -1 }).limit(5).select('-__v').lean(),
      this.postModel.find().sort({ createdAt: -1 }).limit(5).populate('business', 'name').lean(),
    ]);

    return {
      totals: { users, businesses, products, categories, posts, comments },
      active: { businesses: activeBusinesses, products: activeProducts },
      recent: { users: recentUsers, businesses: recentBusinesses, posts: recentPosts },
    };
  }

  users() {
    return this.userModel.find().sort({ createdAt: -1 }).select('-__v').lean();
  }

  async updateUser(id: string, body: Record<string, unknown>) {
    const data: Record<string, unknown> = {};
    for (const key of ['name', 'email', 'phone', 'role']) if (key in body) data[key] = body[key];
    const user = await this.userModel.findByIdAndUpdate(id, data, { new: true }).select('-__v').lean();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async deleteUser(id: string) {
    const result = await this.userModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('User not found');
    return { success: true };
  }

  businesses() {
    return this.businessModel.find().sort({ createdAt: -1 }).populate('owner', 'name email').populate('category', 'name').lean();
  }

  async updateBusiness(id: string, body: Record<string, unknown>) {
    const allowed = ['name', 'description', 'phone', 'address', 'image', 'category', 'active', 'customFields'];
    const data: Record<string, unknown> = {};
    for (const key of allowed) if (key in body) data[key] = body[key];
    const business = await this.businessModel.findByIdAndUpdate(id, data, { new: true }).populate('owner', 'name email').populate('category', 'name').lean();
    if (!business) throw new NotFoundException('Business not found');
    return business;
  }

  async deleteBusiness(id: string) {
    const result = await this.businessModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Business not found');
    return { success: true };
  }

  products() {
    return this.productModel.find().sort({ createdAt: -1 }).populate('business', 'name').lean();
  }

  async updateProduct(id: string, body: Record<string, unknown>) {
    const allowed = ['name', 'description', 'price', 'image', 'active', 'business', 'customFields'];
    const data: Record<string, unknown> = {};
    for (const key of allowed) if (key in body) data[key] = body[key];
    const product = await this.productModel.findByIdAndUpdate(id, data, { new: true }).populate('business', 'name').lean();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async deleteProduct(id: string) {
    const result = await this.productModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Product not found');
    return { success: true };
  }

  categories() {
    return this.categoryModel.find().sort({ createdAt: -1 }).lean();
  }

  async createCategory(body: Record<string, unknown>) {
    return this.categoryModel.create(body);
  }

  async updateCategory(id: string, body: Record<string, unknown>) {
    const allowed = ['name', 'description', 'active', 'itemLabel', 'businessFields', 'itemFields'];
    const data: Record<string, unknown> = {};
    for (const key of allowed) if (key in body) data[key] = body[key];
    const category = await this.categoryModel.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async deleteCategory(id: string) {
    const result = await this.categoryModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Category not found');
    return { success: true };
  }

  posts() {
    return this.postModel.find().sort({ createdAt: -1 }).limit(100).populate('business', 'name').populate('author').lean();
  }

  async updatePost(id: string, body: Record<string, unknown>) {
    const data: Record<string, unknown> = {};
    for (const key of ['content', 'type', 'active', 'images']) if (key in body) data[key] = body[key];
    const post = await this.postModel.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async deletePost(id: string) {
    const result = await this.postModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Post not found');
    return { success: true };
  }

  comments() {
    return this.commentModel.find().sort({ createdAt: -1 }).limit(100).populate('author', 'name email').populate('post', 'content').lean();
  }

  async updateComment(id: string, body: Record<string, unknown>) {
    const data: Record<string, unknown> = {};
    if ('content' in body) data.content = body.content;
    if ('active' in body) data.active = body.active;
    const comment = await this.commentModel.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }

  async deleteComment(id: string) {
    const result = await this.commentModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Comment not found');
    return { success: true };
  }
}

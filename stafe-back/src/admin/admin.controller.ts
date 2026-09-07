import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ClerkGuard } from '../clerk/clerk.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(ClerkGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard') dashboard() { return this.adminService.dashboard(); }

  @Get('users') users() { return this.adminService.users(); }
  @Patch('users/:id') updateUser(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updateUser(id, body); }
  @Delete('users/:id') deleteUser(@Param('id') id: string) { return this.adminService.deleteUser(id); }

  @Get('businesses') businesses() { return this.adminService.businesses(); }
  @Patch('businesses/:id') updateBusiness(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updateBusiness(id, body); }
  @Delete('businesses/:id') deleteBusiness(@Param('id') id: string) { return this.adminService.deleteBusiness(id); }

  @Get('products') products() { return this.adminService.products(); }
  @Patch('products/:id') updateProduct(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updateProduct(id, body); }
  @Delete('products/:id') deleteProduct(@Param('id') id: string) { return this.adminService.deleteProduct(id); }

  @Get('categories') categories() { return this.adminService.categories(); }
  @Post('categories') createCategory(@Body() body: Record<string, unknown>) { return this.adminService.createCategory(body); }
  @Patch('categories/:id') updateCategory(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updateCategory(id, body); }
  @Delete('categories/:id') deleteCategory(@Param('id') id: string) { return this.adminService.deleteCategory(id); }

  @Get('posts') posts() { return this.adminService.posts(); }
  @Patch('posts/:id') updatePost(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updatePost(id, body); }
  @Delete('posts/:id') deletePost(@Param('id') id: string) { return this.adminService.deletePost(id); }

  @Get('comments') comments() { return this.adminService.comments(); }
  @Patch('comments/:id') updateComment(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.adminService.updateComment(id, body); }
  @Delete('comments/:id') deleteComment(@Param('id') id: string) { return this.adminService.deleteComment(id); }
}

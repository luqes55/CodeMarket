import {
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { NotificationsService } from './notifications.service';
import { OptionalClerkGuard } from '../clerk/optional-clerk.guard';
import { UsersService } from '../user/user.service';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService:
      NotificationsService,

    private readonly usersService:
      UsersService,
  ) {}

  // ---------------------------------
  // Obtener notificaciones
  // ---------------------------------

  @ApiBearerAuth()
  @Get()
  @UseGuards(OptionalClerkGuard)
  async findAll(
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId = request.user?.sub;

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (!user) {
        return [];
      }

      return this.notificationsService.findForUser(
        user._id.toString(),
      );
    }

    /*
     * Visitante
     */
    if (visitorId) {
      return this.notificationsService.findForVisitor(
        visitorId,
      );
    }

    return [];
  }

  // ---------------------------------
  // Contador de no leídas
  // ---------------------------------

  @ApiBearerAuth()
  @Get('unread-count')
  @UseGuards(OptionalClerkGuard)
  async countUnread(
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId = request.user?.sub;

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (!user) {
        return { count: 0 };
      }

      return this.notificationsService.countUnreadForUser(
        user._id.toString(),
      );
    }

    /*
     * Visitante
     */
    if (visitorId) {
      return this.notificationsService.countUnreadForVisitor(
        visitorId,
      );
    }

    return { count: 0 };
  }

  // ---------------------------------
  // Marcar una como leída
  // ---------------------------------

  @ApiBearerAuth()
  @Patch(':id/read')
  @UseGuards(OptionalClerkGuard)
  async markAsRead(
    @Param('id') notificationId: string,
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId = request.user?.sub;

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (!user) {
        return {
          success: false,
        };
      }

      return this.notificationsService.markAsRead(
        notificationId,
        user._id.toString(),
      );
    }

    /*
     * Visitante
     */
    if (visitorId) {
      return this.notificationsService.markAsRead(
        notificationId,
        undefined,
        visitorId,
      );
    }

    return {
      success: false,
    };
  }

  // ---------------------------------
  // Marcar todas como leídas
  // ---------------------------------

  @ApiBearerAuth()
  @Patch('read-all')
  @UseGuards(OptionalClerkGuard)
  async markAllAsRead(
    @Req() request: any,
    @Headers('x-visitor-id') visitorId?: string,
  ) {
    const clerkId = request.user?.sub;

    /*
     * Usuario autenticado
     */
    if (clerkId) {
      const user =
        await this.usersService.findByClerkId(
          clerkId,
        );

      if (!user) {
        return {
          success: false,
        };
      }

      return this.notificationsService.markAllAsReadForUser(
        user._id.toString(),
      );
    }

    /*
     * Visitante
     */
    if (visitorId) {
      return this.notificationsService.markAllAsReadForVisitor(
        visitorId,
      );
    }

    return {
      success: false,
    };
  }
}
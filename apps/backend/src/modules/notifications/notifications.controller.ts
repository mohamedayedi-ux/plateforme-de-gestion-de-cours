import {
    Controller,
    Get,
    Patch,
    Delete,
    UseGuards,
    Param,
    Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
    constructor(private notificationsService: NotificationsService) { }

    @Get()
    @ApiOperation({ summary: 'Get all notifications for the current user' })
    async getNotifications(@Req() req: any) {
        return this.notificationsService.findByUserId(req.user.id);
    }

    @Get('unread-count')
    @ApiOperation({ summary: 'Get unread notification count' })
    async getUnreadCount(@Req() req: any) {
        const count = await this.notificationsService.getUnreadCount(req.user.id);
        return { count };
    }

    @Patch(':notificationId/read')
    @ApiOperation({ summary: 'Mark a notification as read' })
    async markAsRead(@Param('notificationId') notificationId: string) {
        return this.notificationsService.markAsRead(notificationId);
    }

    @Patch('mark-all-read')
    @ApiOperation({ summary: 'Mark all notifications as read' })
    async markAllAsRead(@Req() req: any) {
        return this.notificationsService.markAllAsRead(req.user.id);
    }

    @Delete(':notificationId')
    @ApiOperation({ summary: 'Delete a notification' })
    async deleteNotification(@Param('notificationId') notificationId: string) {
        return this.notificationsService.deleteNotification(notificationId);
    }
}

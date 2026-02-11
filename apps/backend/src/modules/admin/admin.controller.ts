import {
    Controller,
    Get,
    Patch,
    UseGuards,
    Param,
    Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { UserRole } from '../../common/enums';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class AdminController {
    constructor(private adminService: AdminService) { }

    @Get('users')
    @ApiOperation({ summary: 'Get all users (admin only)' })
    async getAllUsers() {
        return this.adminService.getAllUsers();
    }

    @Patch('users/:userId/role')
    @ApiOperation({ summary: 'Update user role (admin only)' })
    async updateUserRole(@Param('userId') userId: string, @Body() body: { role: UserRole }) {
        return this.adminService.updateUserRole(userId, body.role);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get system statistics (admin only)' })
    async getStats() {
        return this.adminService.getSystemStats();
    }

    @Get('sync-history')
    @ApiOperation({ summary: 'Get synchronization history (admin only)' })
    async getSyncHistory() {
        return this.adminService.getSyncHistory();
    }
}

import { Controller, Post, Get, UseGuards, Req, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SyncService } from './sync.service';
import { PaginationDto } from '@/common/dto/pagination.dto';

@ApiTags('sync')
@Controller('sync')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SyncController {
    constructor(private syncService: SyncService) { }

    @Post('run')
    @ApiOperation({ summary: 'Manually trigger sync for the current user' })
    async runSync(@Req() req: any) {
        await this.syncService.syncUserCourses(req.user.id);
        return { message: 'Sync completed successfully' };
    }

    @Get('courses')
    @ApiOperation({ summary: 'Get all synchronized courses for the user' })
    async getCourses(@Req() req: any) {
        return this.syncService.getCoursesForUser(req.user.id);
    }

    @Get('courses/:courseId/contents')
    @ApiOperation({ summary: 'Get all content items for a course' })
    async getCourseContents(
        @Req() req: any,
        @Param('courseId') courseId: string,
        @Query() pagination: PaginationDto,
    ) {
        return this.syncService.getCourseContents(courseId, req.user.id);
    }
}

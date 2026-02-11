import { Controller, Get, UseGuards, Req, Param, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ClassroomService } from './classroom.service';

@ApiTags('classroom')
@Controller('classroom')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ClassroomController {
    constructor(private classroomService: ClassroomService) { }

    @Get('courses')
    @ApiOperation({ summary: 'Get all Google Classroom courses for the user' })
    async getCourses(@Req() req: any) {
        return this.classroomService.getCourses(req.user.id);
    }

    @Get('courses/:courseId/coursework')
    @ApiOperation({ summary: 'Get all coursework for a course' })
    async getCourseWork(@Req() req: any, @Param('courseId') courseId: string) {
        return this.classroomService.getCourseWork(req.user.id, courseId);
    }

    @Get('courses/:courseId/announcements')
    @ApiOperation({ summary: 'Get all announcements for a course' })
    async getAnnouncements(@Req() req: any, @Param('courseId') courseId: string) {
        return this.classroomService.getAnnouncements(req.user.id, courseId);
    }

    @Get('drive/files/:fileId')
    @ApiOperation({ summary: 'Download a Google Drive file via backend proxy' })
    async downloadDriveFile(
        @Req() req: any,
        @Param('fileId') fileId: string,
        @Res() res: Response,
    ) {
        const file = await this.classroomService.downloadDriveFile(req.user.id, fileId);

        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${file.name}"`);

        file.stream.pipe(res);
    }
}

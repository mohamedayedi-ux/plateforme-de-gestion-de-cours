import {
    Controller,
    Get,
    Post,
    Patch,
    UseGuards,
    Req,
    Param,
    Body,
    Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { SummaryStatus, UserRole } from '../../common/enums';

@ApiTags('summaries')
@Controller('summaries')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SummarizerController {
    constructor(
        private prisma: PrismaService,
        @InjectQueue('summarizer') private summarizerQueue: Queue,
    ) { }

    @Get()
    @ApiOperation({ summary: 'Get all summaries for user courses' })
    async getSummaries(@Req() req: any, @Query('courseId') courseId?: string) {
        const where: any = {};

        if (courseId) {
            where.courseId = courseId;
        } else {
            // Get user's courses
            const memberships = await this.prisma.courseMembership.findMany({
                where: { userId: req.user.id },
                select: { courseId: true },
            });
            where.courseId = { in: memberships.map(m => m.courseId) };
        }

        return this.prisma.summary.findMany({
            where,
            include: {
                course: true,
                creator: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true,
                    },
                },
                _count: {
                    select: {
                        comments: true,
                        pdfs: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get summary by ID' })
    async getSummary(@Param('id') id: string) {
        return this.prisma.summary.findUnique({
            where: { id },
            include: {
                course: true,
                creator: true,
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatar: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
                pdfs: {
                    orderBy: { version: 'desc' },
                },
                keywordObjs: true,
            },
        });
    }

    @Post(':id/regenerate')
    @ApiOperation({ summary: 'Regenerate a summary' })
    async regenerateSummary(@Param('id') id: string) {
        await this.summarizerQueue.add('regenerate-summary', { summaryId: id });
        return { message: 'Summary regeneration queued' };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update summary (edit manually)' })
    async updateSummary(
        @Req() req: any,
        @Param('id') id: string,
        @Body() data: { shortText?: string; longTextMarkdown?: string },
    ) {
        // 1. Get current summary
        const currentSummary = await this.prisma.summary.findUnique({
            where: { id },
        });

        if (!currentSummary) {
            throw new Error('Summary not found');
        }

        // 2. Archive current content as a version BEFORE updating
        await this.prisma.summaryVersion.create({
            data: {
                summaryId: id,
                version: currentSummary.version,
                longTextMarkdown: currentSummary.longTextMarkdown,
                shortText: currentSummary.shortText,
                keywords: currentSummary.keywords,
                createdBy: req.user.id,
            },
        });

        // 3. Update summary incrementing version
        return this.prisma.summary.update({
            where: { id },
            data: {
                ...data,
                version: currentSummary.version + 1,
                status: SummaryStatus.REVIEWED,
            },
        });
    }

    @Get(':id/history')
    @ApiOperation({ summary: 'Get summary version history' })
    async getHistory(@Param('id') id: string) {
        return this.prisma.summaryVersion.findMany({
            where: { summaryId: id },
            orderBy: { version: 'desc' },
        });
    }

    @Post(':id/restore/:versionId')
    @ApiOperation({ summary: 'Restore a specific version' })
    async restoreVersion(
        @Req() req: any,
        @Param('id') id: string,
        @Param('versionId') versionId: string,
    ) {
        const version = await this.prisma.summaryVersion.findUnique({
            where: { id: versionId },
        });

        if (!version) {
            throw new Error('Version not found');
        }

        const currentSummary = await this.prisma.summary.findUnique({
            where: { id },
        });

        // Archive current before restore
        if (currentSummary) {
            await this.prisma.summaryVersion.create({
                data: {
                    summaryId: id,
                    version: currentSummary.version,
                    longTextMarkdown: currentSummary.longTextMarkdown,
                    shortText: currentSummary.shortText,
                    keywords: currentSummary.keywords,
                    createdBy: req.user.id,
                },
            });
        }

        return this.prisma.summary.update({
            where: { id },
            data: {
                longTextMarkdown: version.longTextMarkdown,
                shortText: version.shortText,
                keywords: version.keywords,
                version: (currentSummary?.version || 0) + 1,
            },
        });
    }

    @Post(':id/approve')
    @UseGuards(RolesGuard)
    @Roles(UserRole.TEACHER, UserRole.ADMIN)
    @ApiOperation({ summary: 'Approve a summary (teachers only)' })
    async approveSummary(@Param('id') id: string, @Req() req: any) {
        return this.prisma.summary.update({
            where: { id },
            data: {
                status: SummaryStatus.APPROVED,
                approvedBy: req.user.id,
                approvedAt: new Date(),
            },
        });
    }
}

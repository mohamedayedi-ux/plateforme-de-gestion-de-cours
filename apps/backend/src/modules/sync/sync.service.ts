import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ClassroomService } from '../classroom/classroom.service';
import { hashContent } from '@/common/utils/hash.util';
import { ContentType, EventType, CourseRole } from '../../common/enums';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class SyncService {
    private readonly logger = new Logger(SyncService.name);

    constructor(
        private prisma: PrismaService,
        private classroomService: ClassroomService,
        @InjectQueue('summarizer') private summarizerQueue: Queue,
    ) { }

    async syncUserCourses(userId: string): Promise<void> {
        this.logger.log(`Starting sync for user ${userId}`);

        try {
            // Fetch courses from Google Classroom
            const googleCourses = await this.classroomService.getCourses(userId);

            for (const googleCourse of googleCourses) {
                if (!googleCourse.id) continue;

                // Upsert course
                const course = await this.prisma.course.upsert({
                    where: { googleCourseId: googleCourse.id },
                    create: {
                        googleCourseId: googleCourse.id,
                        name: googleCourse.name || 'Unnamed Course',
                        section: googleCourse.section,
                        description: googleCourse.descriptionHeading,
                        room: googleCourse.room,
                        courseState: googleCourse.courseState,
                        alternateLink: googleCourse.alternateLink,
                    },
                    update: {
                        name: googleCourse.name || 'Unnamed Course',
                        section: googleCourse.section,
                        description: googleCourse.descriptionHeading,
                        room: googleCourse.room,
                        courseState: googleCourse.courseState,
                        alternateLink: googleCourse.alternateLink,
                        lastSyncAt: new Date(),
                    },
                });

                // Create course membership
                await this.prisma.courseMembership.upsert({
                    where: {
                        userId_courseId: {
                            userId,
                            courseId: course.id,
                        },
                    },
                    create: {
                        userId,
                        courseId: course.id,
                        roleInCourse: CourseRole.STUDENT, // TODO: Determine actual role
                    },
                    update: {},
                });

                // Sync course content
                await this.syncCourseContent(userId, course.id, googleCourse.id);
            }

            this.logger.log(`Sync completed for user ${userId}`);
        } catch (error) {
            this.logger.error(`Sync failed for user ${userId}:`, error);
            throw error;
        }
    }

    private async syncCourseContent(
        userId: string,
        courseId: string,
        googleCourseId: string,
    ): Promise<void> {
        // Sync course work
        const courseWork = await this.classroomService.getCourseWork(userId, googleCourseId);
        for (const work of courseWork) {
            if (!work.id) continue;
            await this.upsertContentItem(courseId, work.id, ContentType.COURSEWORK, {
                title: work.title || 'Untitled',
                body: work.description,
                dueDate: work.dueDate ? this.parseDueDate(work.dueDate) : undefined,
                maxPoints: work.maxPoints,
                workType: work.workType,
                state: work.state,
                alternateLink: work.alternateLink,
                materials: work.materials ? JSON.stringify(work.materials) : null,
                googleUpdatedAt: work.updateTime ? new Date(work.updateTime) : undefined,
            });
        }

        // Sync announcements
        const announcements = await this.classroomService.getAnnouncements(
            userId,
            googleCourseId,
        );
        for (const announcement of announcements) {
            if (!announcement.id) continue;
            await this.upsertContentItem(courseId, announcement.id, ContentType.ANNOUNCEMENT, {
                title: 'Announcement',
                body: announcement.text,
                alternateLink: announcement.alternateLink,
                materials: announcement.materials ? JSON.stringify(announcement.materials) : null,
                googleUpdatedAt: announcement.updateTime ? new Date(announcement.updateTime) : undefined,
            });
        }
    }

    private async upsertContentItem(
        courseId: string,
        googleId: string,
        type: ContentType,
        data: any,
    ): Promise<void> {
        const contentText = `${data.title} ${data.body || ''}`;
        const contentHash = hashContent(contentText);

        const existing = await this.prisma.contentItem.findUnique({
            where: {
                googleId_courseId: { googleId, courseId },
            },
        });

        const isNew = !existing;
        const hasChanged = existing && existing.contentHash !== contentHash;

        if (isNew || hasChanged) {
            await this.prisma.contentItem.upsert({
                where: {
                    googleId_courseId: { googleId, courseId },
                },
                create: {
                    courseId,
                    googleId,
                    type,
                    title: data.title,
                    body: data.body,
                    materials: data.materials ? JSON.stringify(data.materials) : null,
                    dueDate: data.dueDate,
                    maxPoints: data.maxPoints,
                    workType: data.workType,
                    state: data.state,
                    alternateLink: data.alternateLink,
                    contentHash,
                    googleUpdatedAt: data.googleUpdatedAt,
                },
                update: {
                    title: data.title,
                    body: data.body,
                    materials: data.materials ? JSON.stringify(data.materials) : null,
                    dueDate: data.dueDate,
                    maxPoints: data.maxPoints,
                    workType: data.workType,
                    state: data.state,
                    alternateLink: data.alternateLink,
                    contentHash,
                    googleUpdatedAt: data.googleUpdatedAt,
                },
            });

            // Create event
            const eventType = isNew ? EventType.CONTENT_ADDED : EventType.CONTENT_UPDATED;
            await this.prisma.event.create({
                data: {
                    courseId,
                    type: eventType,
                    payload: JSON.stringify({ googleId, type, title: data.title }),
                },
            });

            // Trigger summarization job if content has text
            if (data.body) {
                await this.summarizerQueue.add('process-content', {
                    courseId,
                    googleId,
                });
            }
        }
    }

    private parseDueDate(dueDate: any): Date | undefined {
        if (!dueDate) return undefined;
        try {
            const { year, month, day } = dueDate;
            if (year && month && day) {
                return new Date(year, month - 1, day);
            }
        } catch { }
        return undefined;
    }

    async getCoursesForUser(userId: string) {
        return this.prisma.course.findMany({
            where: {
                memberships: {
                    some: {
                        userId,
                    },
                },
            },
            include: {
                memberships: {
                    where: { userId },
                },
                _count: {
                    select: {
                        contents: true,
                        summaries: true,
                    },
                },
            },
        });
    }

    async getCourseContents(courseId: string, userId: string) {
        // Verify access
        const membership = await this.prisma.courseMembership.findFirst({
            where: { courseId, userId },
        });

        if (!membership) {
            throw new Error('Access denied');
        }

        return this.prisma.contentItem.findMany({
            where: { courseId },
            orderBy: { createdAt: 'desc' },
        });
    }
}

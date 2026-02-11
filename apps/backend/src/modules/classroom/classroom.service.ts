import { Injectable, Logger } from '@nestjs/common';
import { google, classroom_v1, drive_v3 } from 'googleapis';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class ClassroomService {
    private readonly logger = new Logger(ClassroomService.name);

    constructor(private authService: AuthService) { }

    private async getDriveClient(userId: string): Promise<drive_v3.Drive> {
        const tokens = await this.authService.getOAuthTokens(userId);

        if (!tokens) {
            throw new Error('No OAuth tokens found for user');
        }

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_CALLBACK_URL,
        );

        oauth2Client.setCredentials({
            access_token: tokens.accessToken,
            refresh_token: tokens.refreshToken,
        });

        return google.drive({ version: 'v3', auth: oauth2Client });
    }

    private async getClassroomClient(userId: string): Promise<classroom_v1.Classroom> {
        const tokens = await this.authService.getOAuthTokens(userId);

        if (!tokens) {
            throw new Error('No OAuth tokens found for user');
        }

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_CALLBACK_URL,
        );

        oauth2Client.setCredentials({
            access_token: tokens.accessToken,
            refresh_token: tokens.refreshToken,
        });

        return google.classroom({ version: 'v1', auth: oauth2Client });
    }

    async downloadDriveFile(userId: string, fileId: string) {
        const drive = await this.getDriveClient(userId);

        const metadata = await drive.files.get({
            fileId,
            fields: 'name,mimeType',
        });

        const media = await drive.files.get(
            { fileId, alt: 'media' },
            { responseType: 'stream' },
        );

        return {
            name: metadata.data.name || `file-${fileId}`,
            mimeType: metadata.data.mimeType || 'application/octet-stream',
            stream: media.data,
        };
    }

    async getCourses(userId: string): Promise<any[]> {
        try {
            const tokens = await this.authService.getOAuthTokens(userId);

            if (!tokens) {
                this.logger.log(`No OAuth tokens for user ${userId}, falling back to local courses`);
                return this.getLocalCourses(userId);
            }

            const classroom = await this.getClassroomClient(userId);
            const courses: classroom_v1.Schema$Course[] = [];
            let pageToken: string | undefined;

            do {
                const response = await classroom.courses.list({
                    pageSize: 100,
                    pageToken,
                });

                if (response.data.courses) {
                    courses.push(...response.data.courses);
                }

                pageToken = response.data.nextPageToken || undefined;
            } while (pageToken);

            this.logger.log(`Fetched ${courses.length} courses from Google for user ${userId}`);
            return courses;
        } catch (error) {
            this.logger.warn(`Error fetching courses from Google for user ${userId}, falling back to local: ${error.message}`);
            return this.getLocalCourses(userId);
        }
    }

    private async getLocalCourses(userId: string) {
        // Find courses where the user has a membership
        const memberships = await this.authService['prisma'].courseMembership.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        _count: {
                            select: {
                                contents: true,
                                summaries: true,
                            }
                        }
                    }
                }
            }
        });

        return memberships.map(m => ({
            id: m.course.id,
            name: m.course.name,
            section: m.course.section,
            description: m.course.description,
            room: m.course.room,
            _count: m.course._count,
        }));
    }

    async getCourseWork(
        userId: string,
        courseId: string,
    ): Promise<any[]> {
        try {
            const classroom = await this.getClassroomClient(userId).catch(() => null);
            if (!classroom) return this.getLocalContent(courseId, 'COURSEWORK');

            const courseWork: classroom_v1.Schema$CourseWork[] = [];
            let pageToken: string | undefined;

            do {
                const response = await classroom.courses.courseWork.list({
                    courseId,
                    pageSize: 100,
                    pageToken,
                });

                if (response.data.courseWork) {
                    courseWork.push(...response.data.courseWork);
                }

                pageToken = response.data.nextPageToken || undefined;
            } while (pageToken);

            return courseWork;
        } catch (error) {
            return this.getLocalContent(courseId, 'COURSEWORK');
        }
    }

    async getAnnouncements(
        userId: string,
        courseId: string,
    ): Promise<any[]> {
        try {
            const classroom = await this.getClassroomClient(userId).catch(() => null);
            if (!classroom) return this.getLocalContent(courseId, 'ANNOUNCEMENT');

            const announcements: classroom_v1.Schema$Announcement[] = [];
            let pageToken: string | undefined;

            do {
                const response = await classroom.courses.announcements.list({
                    courseId,
                    pageSize: 100,
                    pageToken,
                });

                if (response.data.announcements) {
                    announcements.push(...response.data.announcements);
                }

                pageToken = response.data.nextPageToken || undefined;
            } while (pageToken);

            return announcements;
        } catch (error) {
            return this.getLocalContent(courseId, 'ANNOUNCEMENT');
        }
    }

    private async getLocalContent(courseId: string, type: string) {
        return this.authService['prisma'].contentItem.findMany({
            where: {
                courseId,
                type,
            },
        });
    }

    async getCourseStudents(
        userId: string,
        courseId: string,
    ): Promise<classroom_v1.Schema$Student[]> {
        try {
            const classroom = await this.getClassroomClient(userId);
            const students: classroom_v1.Schema$Student[] = [];
            let pageToken: string | undefined;

            do {
                const response = await classroom.courses.students.list({
                    courseId,
                    pageSize: 100,
                    pageToken,
                });

                if (response.data.students) {
                    students.push(...response.data.students);
                }

                pageToken = response.data.nextPageToken || undefined;
            } while (pageToken);

            return students;
        } catch (error) {
            this.logger.error(
                `Error fetching students for course ${courseId}:`,
                error,
            );
            return [];
        }
    }

    async getCourseTeachers(
        userId: string,
        courseId: string,
    ): Promise<classroom_v1.Schema$Teacher[]> {
        try {
            const classroom = await this.getClassroomClient(userId);
            const teachers: classroom_v1.Schema$Teacher[] = [];
            let pageToken: string | undefined;

            do {
                const response = await classroom.courses.teachers.list({
                    courseId,
                    pageSize: 100,
                    pageToken,
                });

                if (response.data.teachers) {
                    teachers.push(...response.data.teachers);
                }

                pageToken = response.data.nextPageToken || undefined;
            } while (pageToken);

            return teachers;
        } catch (error) {
            this.logger.error(
                `Error fetching teachers for course ${courseId}:`,
                error,
            );
            return [];
        }
    }
}

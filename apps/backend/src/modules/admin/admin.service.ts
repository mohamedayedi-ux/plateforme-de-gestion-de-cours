import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../../common/enums';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) { }

    async getAllUsers() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                avatar: true,
                role: true,
                createdAt: true,
                _count: {
                    select: {
                        courseMemberships: true,
                        summaries: true,
                        comments: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async updateUserRole(userId: string, role: UserRole) {
        return this.prisma.user.update({
            where: { id: userId },
            data: { role },
        });
    }

    async getSystemStats() {
        const [
            totalUsers,
            totalCourses,
            totalContents,
            totalSummaries,
            totalPdfs,
            totalComments,
            recentSyncs,
        ] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.course.count(),
            this.prisma.contentItem.count(),
            this.prisma.summary.count(),
            this.prisma.pdfDocument.count(),
            this.prisma.comment.count(),
            this.prisma.event.findMany({
                where: { type: 'SYNC_COMPLETED' },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
        ]);

        return {
            totalUsers,
            totalCourses,
            totalContents,
            totalSummaries,
            totalPdfs,
            totalComments,
            recentSyncs,
        };
    }

    async getSyncHistory(limit: number = 50) {
        return this.prisma.event.findMany({
            where: {
                type: {
                    in: ['SYNC_STARTED', 'SYNC_COMPLETED', 'SYNC_FAILED'],
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '../../common/enums';

@Injectable()
export class CommentsService {
    constructor(private prisma: PrismaService) { }

    async create(summaryId: string, userId: string, body: string, anchor?: string) {
        const comment = await this.prisma.comment.create({
            data: {
                summaryId,
                userId,
                body,
                anchor,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        });

        // Notify summary creator
        const summary = await this.prisma.summary.findUnique({
            where: { id: summaryId },
            select: { createdBy: true, title: true },
        });

        if (summary && summary.createdBy !== userId) {
            await this.prisma.notification.create({
                data: {
                    userId: summary.createdBy,
                    type: NotificationType.COMMENT_ADDED,
                    title: 'Nouveau commentaire',
                    message: `Un commentaire a été ajouté sur "${summary.title}"`,
                    link: `/summaries/${summaryId}`,
                },
            });
        }

        return comment;
    }

    async findBySummaryId(summaryId: string) {
        return this.prisma.comment.findMany({
            where: { summaryId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async update(commentId: string, body: string) {
        return this.prisma.comment.update({
            where: { id: commentId },
            data: { body },
        });
    }

    async resolve(commentId: string) {
        return this.prisma.comment.update({
            where: { id: commentId },
            data: { resolved: true },
        });
    }

    async delete(commentId: string) {
        return this.prisma.comment.delete({
            where: { id: commentId },
        });
    }
}

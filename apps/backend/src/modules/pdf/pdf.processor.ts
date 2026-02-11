import { Processor, Process } from '@nestjs/bull';
import { Logger, OnModuleInit } from '@nestjs/common';
import { Job } from 'bull';
import { PdfService } from './pdf.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventType, NotificationType } from '../../common/enums';
import { LiteQueueRegistry } from '../../common/lite-queue.module';

@Processor('pdf')
export class PdfProcessor implements OnModuleInit {
    private readonly logger = new Logger(PdfProcessor.name);

    constructor(
        private pdfService: PdfService,
        private prisma: PrismaService,
        private registry: LiteQueueRegistry,
    ) { }

    onModuleInit() {
        this.registry.registerHandler('pdf', 'generate-pdf', (data) => this.handleGeneratePdf({ data } as any));
    }

    @Process('generate-pdf')
    async handleGeneratePdf(job: Job) {
        const { summaryId } = job.data;
        this.logger.log(`Generating PDF for summary ${summaryId}`);

        try {
            const pdfPath = await this.pdfService.generatePdf(summaryId);

            // Create event
            const summary = await this.prisma.summary.findUnique({
                where: { id: summaryId },
                include: { course: true },
            });

            if (summary) {
                await this.prisma.event.create({
                    data: {
                        courseId: summary.courseId,
                        type: EventType.PDF_GENERATED,
                        payload: JSON.stringify({
                            summaryId,
                            pdfPath,
                            version: summary.version,
                        }),
                    },
                });

                // Notify course members
                const memberships = await this.prisma.courseMembership.findMany({
                    where: { courseId: summary.courseId },
                });

                for (const membership of memberships) {
                    await this.prisma.notification.create({
                        data: {
                            userId: membership.userId,
                            type: NotificationType.PDF_GENERATED,
                            title: 'Nouveau PDF généré',
                            message: `Un PDF a été généré pour le résumé "${summary.title}"`,
                            link: `/summaries/${summaryId}`,
                        },
                    });
                }
            }

            this.logger.log(`PDF generated successfully for summary ${summaryId}`);
        } catch (error) {
            this.logger.error(`PDF generation failed for summary ${summaryId}:`, error);
            throw error;
        }
    }
}

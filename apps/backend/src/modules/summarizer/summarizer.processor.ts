import { Processor, Process } from '@nestjs/bull';
import { Logger, Injectable, OnModuleInit } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { LiteQueueRegistry } from '../../common/lite-queue.module';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import {
    BaseSummarizerService,
    OpenAISummarizerService,
    ExtractiveSummarizerService,
} from './summarizer.service';
import { SummaryScope, SummaryStatus } from '../../common/enums';

@Injectable()
@Processor('summarizer')
export class SummarizerProcessor implements OnModuleInit {
    private readonly logger = new Logger(SummarizerProcessor.name);
    private summarizerService: BaseSummarizerService;

    constructor(
        private prisma: PrismaService,
        private openAISummarizer: OpenAISummarizerService,
        private extractiveSummarizer: ExtractiveSummarizerService,
        @InjectQueue('pdf') private pdfQueue: Queue,
        private registry: LiteQueueRegistry,
    ) {
        // Choose summarizer based on configuration
        const provider = process.env.LLM_PROVIDER || 'none';
        if (provider === 'openai' && process.env.OPENAI_API_KEY) {
            this.summarizerService = this.openAISummarizer;
            this.logger.log('Using OpenAI summarizer');
        } else {
            this.summarizerService = this.extractiveSummarizer;
            this.logger.log('Using extractive summarizer (fallback)');
        }
    }

    onModuleInit() {
        this.registry.registerHandler('summarizer', 'process-content', (data) => this.handleProcessContent({ data } as any));
        this.registry.registerHandler('summarizer', 'regenerate-summary', (data) => this.handleRegenerateSummary({ data } as any));
    }

    @Process('process-content')
    async handleProcessContent(job: Job) {
        const { courseId, googleId } = job.data;
        this.logger.log(`Processing content ${googleId} for course ${courseId}`);

        try {
            // Get content item
            const contentItem = await this.prisma.contentItem.findUnique({
                where: {
                    googleId_courseId: { googleId, courseId },
                },
                include: {
                    course: true,
                },
            });

            if (!contentItem || !contentItem.body) {
                this.logger.warn(`No content found for ${googleId}`);
                return;
            }

            // Generate summary
            const summaryResult = await this.summarizerService.generateSummary(
                contentItem.body,
                {
                    title: contentItem.title,
                    courseNom: contentItem.course.name,
                },
            );

            // Get system user (or first admin) to be the creator
            const systemUser = await this.prisma.user.findFirst({
                where: { role: 'ADMIN' },
            });

            if (!systemUser) {
                this.logger.error('No admin user found to create summary');
                return;
            }

            // Create summary
            const summary = await this.prisma.summary.create({
                data: {
                    courseId,
                    scope: SummaryScope.TOPIC,
                    status: SummaryStatus.DRAFT,
                    title: contentItem.title,
                    shortText: summaryResult.shortText,
                    longTextMarkdown: summaryResult.longText,
                    keywords: JSON.stringify(summaryResult.keywords),
                    quizJson: summaryResult.quiz ? JSON.stringify(summaryResult.quiz) : null,
                    createdBy: systemUser.id,
                },
            });

            // Store keywords as separate entities for knowledge map
            for (const keyword of summaryResult.keywords) {
                await this.prisma.keyword.upsert({
                    where: {
                        word_summaryId: {
                            word: keyword.toLowerCase(),
                            summaryId: summary.id,
                        },
                    },
                    create: {
                        word: keyword.toLowerCase(),
                        summaryId: summary.id,
                        count: 1,
                    },
                    update: {
                        count: { increment: 1 },
                    },
                });
            }

            // Trigger PDF generation
            await this.pdfQueue.add('generate-pdf', {
                summaryId: summary.id,
            });

            this.logger.log(`Summary created for content ${googleId}`);
        } catch (error) {
            this.logger.error(`Failed to process content ${googleId}:`, error);
            throw error;
        }
    }

    @Process('regenerate-summary')
    async handleRegenerateSummary(job: Job) {
        const { summaryId } = job.data;
        this.logger.log(`Regenerating summary ${summaryId}`);

        try {
            const summary = await this.prisma.summary.findUnique({
                where: { id: summaryId },
                include: { course: true },
            });

            if (!summary) {
                this.logger.error(`Summary ${summaryId} not found`);
                return;
            }

            // Get related content
            const contents = await this.prisma.contentItem.findMany({
                where: { courseId: summary.courseId },
                take: 10,
                orderBy: { createdAt: 'desc' },
            });

            const combinedText = contents.map(c => `${c.title}\n${c.body || ''}`).join('\n\n');

            // Regenerate
            const summaryResult = await this.summarizerService.generateSummary(combinedText);

            // Update summary (increment version)
            await this.prisma.summary.update({
                where: { id: summaryId },
                data: {
                    shortText: summaryResult.shortText,
                    longTextMarkdown: summaryResult.longText,
                    keywords: JSON.stringify(summaryResult.keywords),
                    quizJson: summaryResult.quiz ? JSON.stringify(summaryResult.quiz) : null,
                    version: { increment: 1 },
                    status: SummaryStatus.DRAFT,
                },
            });

            // Regenerate PDF
            await this.pdfQueue.add('generate-pdf', { summaryId });

            this.logger.log(`Summary ${summaryId} regenerated`);
        } catch (error) {
            this.logger.error(`Failed to regenerate summary ${summaryId}:`, error);
            throw error;
        }
    }
}

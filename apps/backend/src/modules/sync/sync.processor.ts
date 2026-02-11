import { Processor, Process } from '@nestjs/bull';
import { Logger, OnModuleInit } from '@nestjs/common';
import { Job } from 'bull';
import { SyncService } from './sync.service';
import { LiteQueueRegistry } from '../../common/lite-queue.module';

@Processor('sync')
export class SyncProcessor implements OnModuleInit {
    private readonly logger = new Logger(SyncProcessor.name);

    constructor(
        private syncService: SyncService,
        private registry: LiteQueueRegistry
    ) { }

    onModuleInit() {
        this.registry.registerHandler('sync', 'sync-user-courses', (data) => this.handleSyncUserCourses({ data } as any));
    }

    @Process('sync-user-courses')
    async handleSyncUserCourses(job: Job) {
        const { userId } = job.data;
        this.logger.log(`Processing sync job for user ${userId}`);

        try {
            await this.syncService.syncUserCourses(userId);
            this.logger.log(`Sync job completed for user ${userId}`);
        } catch (error) {
            this.logger.error(`Sync job failed for user ${userId}:`, error);
            throw error;
        }
    }
}

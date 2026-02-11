import { Module } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { SyncProcessor } from './sync.processor';
import { ClassroomModule } from '../classroom/classroom.module';
import { LiteQueueModule } from '../../common/lite-queue.module';

@Module({
    imports: [
        ClassroomModule,
        LiteQueueModule.registerQueues(['sync', 'summarizer']),
    ],
    providers: [SyncService, SyncProcessor],
    controllers: [SyncController],
    exports: [SyncService],
})
export class SyncModule { }

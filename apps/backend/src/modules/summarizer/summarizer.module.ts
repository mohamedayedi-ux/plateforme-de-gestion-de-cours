import { Module } from '@nestjs/common';
import { SummarizerController } from './summarizer.controller';
import { SummarizerProcessor } from './summarizer.processor';
import {
    OpenAISummarizerService,
    ExtractiveSummarizerService,
} from './summarizer.service';
import { LiteQueueModule } from '../../common/lite-queue.module';

@Module({
    imports: [
        LiteQueueModule.registerQueues(['summarizer', 'pdf']),
    ],
    providers: [SummarizerProcessor, OpenAISummarizerService, ExtractiveSummarizerService],
    controllers: [SummarizerController],
    exports: [OpenAISummarizerService, ExtractiveSummarizerService],
})
export class SummarizerModule { }

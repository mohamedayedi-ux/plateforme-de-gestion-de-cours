import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { PdfService } from './pdf.service';
import { PdfController } from './pdf.controller';
import { PdfProcessor } from './pdf.processor';
import { LiteQueueModule } from '../../common/lite-queue.module';

@Module({
    imports: [
        LiteQueueModule.registerQueues(['pdf']),
    ],
    providers: [PdfService, PdfProcessor],
    controllers: [PdfController],
    exports: [PdfService],
})
export class PdfModule { }

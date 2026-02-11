import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import * as path from 'path';

import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClassroomModule } from './modules/classroom/classroom.module';
import { SyncModule } from './modules/sync/sync.module';
import { SummarizerModule } from './modules/summarizer/summarizer.module';
import { PdfModule } from './modules/pdf/pdf.module';
import { CommentsModule } from './modules/comments/comments.module';
// import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
    imports: [
        // Configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [
                path.resolve(process.cwd(), '.env'),
                path.resolve(process.cwd(), '../../.env'),
                '.env',
            ],
        }),

        // Scheduling (for cron jobs)
        ScheduleModule.forRoot(),

        // Rate limiting
        ThrottlerModule.forRoot([
            {
                ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
                limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
            },
        ]),

        // BullMQ (job queue) - DISABLED
        // BullModule.forRoot({
        //     redis: {
        //         host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
        //         port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379', 10),
        //     },
        // }),

        // Application modules
        PrismaModule,
        AuthModule,
        UsersModule,
        ClassroomModule,
        SyncModule,
        SummarizerModule,
        PdfModule,
        CommentsModule,
        // NotificationsModule,
        AdminModule,
    ],
})
export class AppModule { }

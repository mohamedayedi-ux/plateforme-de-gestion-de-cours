import { Module } from '@nestjs/common';
import { ClassroomService } from './classroom.service';
import { ClassroomController } from './classroom.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [AuthModule],
    providers: [ClassroomService],
    controllers: [ClassroomController],
    exports: [ClassroomService],
})
export class ClassroomModule { }

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    UseGuards,
    Param,
    Body,
    Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CommentsService } from './comments.service';

@ApiTags('comments')
@Controller('comments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CommentsController {
    constructor(private commentsService: CommentsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a comment on a summary' })
    async createComment(
        @Req() req: any,
        @Body() body: { summaryId: string; body: string; anchor?: string },
    ) {
        return this.commentsService.create(body.summaryId, req.user.id, body.body, body.anchor);
    }

    @Get('summaries/:summaryId')
    @ApiOperation({ summary: 'Get all comments for a summary' })
    async getComments(@Param('summaryId') summaryId: string) {
        return this.commentsService.findBySummaryId(summaryId);
    }

    @Patch(':commentId')
    @ApiOperation({ summary: 'Update a comment' })
    async updateComment(@Param('commentId') commentId: string, @Body() body: { body: string }) {
        return this.commentsService.update(commentId, body.body);
    }

    @Patch(':commentId/resolve')
    @ApiOperation({ summary: 'Mark a comment as resolved' })
    async resolveComment(@Param('commentId') commentId: string) {
        return this.commentsService.resolve(commentId);
    }

    @Delete(':commentId')
    @ApiOperation({ summary: 'Delete a comment' })
    async deleteComment(@Param('commentId') commentId: string) {
        return this.commentsService.delete(commentId);
    }
}

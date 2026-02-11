import { Controller, Get, Post, UseGuards, Param, Res, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PdfService } from './pdf.service';
import * as fs from 'fs/promises';
import * as path from 'path';

@ApiTags('pdf')
@Controller('pdf')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PdfController {
    constructor(private pdfService: PdfService) { }

    @Post(':id/generate')
    @ApiOperation({ summary: 'Manually trigger PDF generation (Debug)' })
    async triggerGeneration(@Param('id') id: string) {
        try {
            const path = await this.pdfService.generatePdf(id);
            return { message: 'PDF generated', path };
        } catch (error) {
            return { message: 'Generation failed', error: error.message };
        }
    }

    @Get('summaries/:summaryId')
    @ApiOperation({ summary: 'Download PDF for a summary' })
    async downloadPdf(
        @Param('summaryId') summaryId: string,
        @Query('version') version: string,
        @Res() res: Response,
    ) {
        const versionNum = version ? parseInt(version, 10) : undefined;
        const pdfPath = await this.pdfService.getPdfPath(summaryId, versionNum);

        if (!pdfPath) {
            return res.status(404).json({ message: 'PDF not found' });
        }

        try {
            const fileBuffer = await fs.readFile(pdfPath);
            const filename = path.basename(pdfPath) || 'summary.pdf';

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
            res.send(fileBuffer);
        } catch (error) {
            const err = error as NodeJS.ErrnoException;
            if (err?.code === 'ENOENT') {
                return res.status(404).json({ message: 'PDF file not found on disk' });
            }

            return res.status(500).json({ message: 'Error reading PDF file' });
        }
    }
}

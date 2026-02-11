import { Injectable, Logger } from '@nestjs/common';
import puppeteer from 'puppeteer';
import * as fs from 'fs/promises';
import * as path from 'path';
import QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';
import { marked } from 'marked';

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);
  private readonly uploadDir: string;

  constructor(private prisma: PrismaService) {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads/pdfs';
  }

  async generatePdf(summaryId: string): Promise<string> {
    this.logger.log(`Generating PDF for summary ${summaryId}`);

    try {
      // Get summary data
      const summary = await this.prisma.summary.findUnique({
        where: { id: summaryId },
        include: {
          course: true,
          creator: true,
        },
      });

      if (!summary) {
        throw new Error(`Summary ${summaryId} not found`);
      }

      // Generate QR code for web link
      const webLink = `${process.env.FRONTEND_URL}/summaries/${summaryId}`;
      const qrCodeDataUrl = await QRCode.toDataURL(webLink);

      // Render HTML
      const html = this.generateHtmlTemplate(summary, qrCodeDataUrl);

      // Create PDF with Puppeteer
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });

      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      // Ensure upload directory exists
      await fs.mkdir(this.uploadDir, { recursive: true });

      // Generate filename
      const timestamp = Date.now();
      const filename = `summary-${summaryId}-v${summary.version}-${timestamp}.pdf`;
      const filePath = path.join(this.uploadDir, filename);

      // Generate PDF
      await page.pdf({
        path: filePath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          bottom: '20mm',
          left: '15mm',
          right: '15mm',
        },
      });

      await browser.close();

      // Get file size
      const stats = await fs.stat(filePath);

      // Save to database
      await this.prisma.pdfDocument.create({
        data: {
          summaryId,
          storagePath: filePath,
          fileName: filename,
          fileSize: stats.size,
          version: summary.version,
        },
      });

      this.logger.log(`PDF generated successfully: ${filename}`);
      return filePath;
    } catch (error) {
      this.logger.error(`PDF generation failed for summary ${summaryId}:`, error);
      throw error;
    }
  }

  private generateHtmlTemplate(summary: any, qrCodeDataUrl: string): string {
    const longTextHtml = marked.parse(summary.longTextMarkdown || '');
    const keywordsList = typeof summary.keywords === 'string'
      ? JSON.parse(summary.keywords)
      : (summary.keywords || []);

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${summary.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: white;
    }
    
    .cover-page {
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      page-break-after: always;
    }
    
    .cover-page h1 {
      font-size: 48px;
      margin-bottom: 20px;
    }
    
    .cover-page h2 {
      font-size: 32px;
      font-weight: 300;
      margin-bottom: 40px;
    }
    
    .cover-metadata {
      margin-top: 40px;
      font-size: 18px;
    }
    
    .cover-metadata p {
      margin: 10px 0;
    }
    
    .toc {
      page-break-after: always;
      padding: 40px 0;
    }
    
    .toc h2 {
      font-size: 32px;
      color: #667eea;
      margin-bottom: 30px;
      border-bottom: 3px solid #667eea;
      padding-bottom: 10px;
    }
    
    .toc ul {
      list-style: none;
      padding-left: 0;
    }
    
    .toc li {
      margin: 15px 0;
      padding-left: 20px;
      font-size: 18px;
    }
    
    .content {
      padding: 20px 0;
    }
    
    .section {
      margin-bottom: 40px;
      page-break-inside: avoid;
    }
    
    .section h2 {
      font-size: 28px;
      color: #667eea;
      margin-bottom: 20px;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    
    .section h3 {
      font-size: 22px;
      color: #764ba2;
      margin: 20px 0 10px;
    }
    
    .section p {
      margin: 15px 0;
      text-align: justify;
    }
    
    .highlight-box {
      background: #f0f4ff;
      border-left: 5px solid #667eea;
      padding: 20px;
      margin: 20px 0;
      border-radius: 5px;
    }
    
    .highlight-box h3 {
      color: #667eea;
      margin-top: 0;
    }
    
    .keywords {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 20px 0;
    }
    
    .keyword {
      background: #667eea;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
    }
    
    .qr-section {
      text-align: center;
      margin: 40px 0;
      padding: 20px;
      background: #f9f9f9;
      border-radius: 10px;
    }
    
    .qr-section img {
      width: 150px;
      height: 150px;
    }
    
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    
    ul, ol {
      margin-left: 30px;
      margin-bottom: 15px;
    }
    
    li {
      margin: 8px 0;
    }

    code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }
    
    pre {
      background: #f4f4f4;
      padding: 15px;
      border-radius: 5px;
      overflow-x: auto;
      margin: 15px 0;
    }
    
    pre code {
      background: none;
      padding: 0;
    }
  </style>
</head>
<body>
  <!-- Cover Page -->
  <div class="cover-page">
    <h1>Résumé de Cours</h1>
    <h2>${summary.title}</h2>
    <div class="cover-metadata">
      <p><strong>Cours:</strong> ${summary.course.name}</p>
      ${summary.course.section ? `<p><strong>Section:</strong> ${summary.course.section}</p>` : ''}
      <p><strong>Auteur:</strong> ${summary.creator.name}</p>
      <p><strong>Date:</strong> ${new Date(summary.createdAt).toLocaleDateString('fr-FR')}</p>
      <p><strong>Version:</strong> ${summary.version}</p>
      <p><strong>Statut:</strong> ${this.getStatusLabel(summary.status)}</p>
    </div>
  </div>

  <!-- Table of Contents -->
  <div class="toc">
    <h2>📑 Sommaire</h2>
    <ul>
      <li>1. Résumé rapide</li>
      <li>2. Résumé détaillé</li>
      <li>3. Mots-clés importants</li>
      ${summary.quizJson && summary.quizJson.length > 0 ? '<li>4. Questions de révision</li>' : ''}
      <li>Accès en ligne (QR Code)</li>
    </ul>
  </div>

  <!-- Content -->
  <div class="content">
    <!-- Quick Summary -->
    <div class="section">
      <h2>🔍 Résumé rapide</h2>
      <div class="highlight-box">
        <p>${summary.shortText}</p>
      </div>
    </div>

    <!-- Detailed Summary -->
    <div class="section">
      <h2>📚 Résumé détaillé</h2>
      ${longTextHtml}
    </div>

    <!-- Keywords -->
    ${keywordsList && keywordsList.length > 0
        ? `
    <div class="section">
      <h2>🔑 Mots-clés importants</h2>
      <div class="keywords">
        ${keywordsList.map((kw: string) => `<span class="keyword">${kw}</span>`).join('')}
      </div>
    </div>
    `
        : ''
      }

    <!-- Quiz -->
    ${summary.quizJson && summary.quizJson.length > 0
        ? `
    <div class="section">
      <h2>❓ Questions de révision</h2>
      ${summary.quizJson
          .map(
            (
              q: {
                question: string;
                options: string[];
                correctAnswer: string;
                explanation?: string;
              },
              idx: number,
            ) => `
        <div style="margin-bottom: 30px;">
          <h3>Question ${idx + 1}</h3>
          <p><strong>${q.question}</strong></p>
          <ol type="A">
            ${q.options.map((opt: string) => `<li>${opt}</li>`).join('')}
          </ol>
          <p style="color: #667eea;"><strong>Réponse:</strong> ${q.correctAnswer}</p>
          ${q.explanation ? `<p><em>Explication: ${q.explanation}</em></p>` : ''}
        </div>
      `,
          )
          .join('')}
    </div>
    `
        : ''
      }

    <!-- QR Code -->
    <div class="qr-section">
      <h3>📱 Accéder en ligne</h3>
      <p>Scannez ce code QR pour accéder à ce résumé sur la plateforme</p>
      <img src="${qrCodeDataUrl}" alt="QR Code" />
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>Généré par Classroom Companion | ${new Date().toLocaleString('fr-FR')}</p>
      <p>Ce document est une version ${summary.version} du résumé</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      DRAFT: '📝 Brouillon',
      REVIEWED: '👀 Révisé',
      APPROVED: '✅ Approuvé',
    };
    return labels[status] || status;
  }

  async getPdfPath(summaryId: string, version?: number): Promise<string | null> {
    const query: any = { summaryId };
    if (version) {
      query.version = version;
    }

    const pdf = await this.prisma.pdfDocument.findFirst({
      where: query,
      orderBy: { version: 'desc' },
    });

    return pdf?.storagePath || null;
  }
}

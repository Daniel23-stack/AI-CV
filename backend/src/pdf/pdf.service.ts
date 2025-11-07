import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfService {
  async generateResumePdf(resumeContent: any, templateConfig?: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      if (resumeContent.personalInfo) {
        doc.fontSize(20).text(resumeContent.personalInfo.name || '', { align: 'center' });
        doc.fontSize(12).text(
          `${resumeContent.personalInfo.email || ''} | ${resumeContent.personalInfo.phone || ''}`,
          { align: 'center' },
        );
        doc.moveDown();
      }

      // Summary
      if (resumeContent.summary) {
        doc.fontSize(14).text('Summary', { underline: true });
        doc.fontSize(11).text(resumeContent.summary);
        doc.moveDown();
      }

      // Experience
      if (resumeContent.experience && resumeContent.experience.length > 0) {
        doc.fontSize(14).text('Experience', { underline: true });
        resumeContent.experience.forEach((exp: any) => {
          doc.fontSize(12).text(`${exp.title} - ${exp.company}`, { continued: true });
          doc.fontSize(10).text(` (${exp.startDate} - ${exp.endDate || 'Present'})`, {
            align: 'right',
          });
          doc.fontSize(11).text(exp.description || '');
          doc.moveDown(0.5);
        });
        doc.moveDown();
      }

      // Education
      if (resumeContent.education && resumeContent.education.length > 0) {
        doc.fontSize(14).text('Education', { underline: true });
        resumeContent.education.forEach((edu: any) => {
          doc.fontSize(12).text(`${edu.degree} - ${edu.school}`, { continued: true });
          doc.fontSize(10).text(` (${edu.year})`, { align: 'right' });
          doc.moveDown(0.5);
        });
        doc.moveDown();
      }

      // Skills
      if (resumeContent.skills && resumeContent.skills.length > 0) {
        doc.fontSize(14).text('Skills', { underline: true });
        doc.fontSize(11).text(resumeContent.skills.join(', '));
      }

      doc.end();
    });
  }

  async generateCoverLetterPdf(coverLetterContent: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(11).text(coverLetterContent, {
        align: 'left',
        lineGap: 5,
      });

      doc.end();
    });
  }
}


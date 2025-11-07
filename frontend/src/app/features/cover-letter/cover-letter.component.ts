import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-cover-letter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h1>Cover Letter Generator</h1>
      <div class="card">
        <div class="form-group">
          <label>Select Resume</label>
          <select [(ngModel)]="selectedResumeId" name="resume">
            <option value="">Select a resume</option>
            <option *ngFor="let resume of resumes" [value]="resume.id">{{ resume.title }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Job Description</label>
          <textarea [(ngModel)]="jobDescription" name="jobDescription" placeholder="Paste the job description here"></textarea>
        </div>
        <button (click)="generateCoverLetter()" class="btn btn-primary" [disabled]="!selectedResumeId || !jobDescription">
          Generate Cover Letter
        </button>
      </div>

      <div *ngIf="coverLetter" class="card">
        <h2>Generated Cover Letter</h2>
        <div class="cover-letter-content">
          <pre>{{ coverLetter.content }}</pre>
        </div>
        <button (click)="downloadPdf()" class="btn btn-primary">Download PDF</button>
        <button (click)="saveCoverLetter()" class="btn btn-secondary">Save</button>
      </div>
    </div>
  `,
})
export class CoverLetterComponent implements OnInit {
  resumes: any[] = [];
  selectedResumeId = '';
  jobDescription = '';
  coverLetter: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadResumes();
  }

  loadResumes() {
    this.http.get(`${API_URL}/resumes`).subscribe((resumes: any) => {
      this.resumes = resumes;
    });
  }

  generateCoverLetter() {
    this.http.post(`${API_URL}/cover-letters`, {
      resumeId: this.selectedResumeId,
      jobDescription: this.jobDescription,
    }).subscribe((coverLetter: any) => {
      this.coverLetter = coverLetter;
    });
  }

  downloadPdf() {
    if (!this.coverLetter) return;
    window.open(`${API_URL}/cover-letters/${this.coverLetter.id}/pdf`, '_blank');
  }

  saveCoverLetter() {
    // Cover letter is already saved when generated
    alert('Cover letter saved!');
  }
}


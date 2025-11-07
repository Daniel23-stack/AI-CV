import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-resume-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="container">
      <h1>{{ resumeId ? 'Edit Resume' : 'Create New Resume' }}</h1>
      <div *ngIf="selectedTemplate" class="template-badge">
        <span>Template: <strong>{{ selectedTemplate.name }}</strong></span>
      </div>
      <form (ngSubmit)="onSubmit()">
        <div class="card">
          <h2>Personal Information</h2>
          <div class="form-group">
            <label>Name</label>
            <input [(ngModel)]="resumeData.personalInfo.name" name="name">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="resumeData.personalInfo.email" name="email">
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input [(ngModel)]="resumeData.personalInfo.phone" name="phone">
          </div>
        </div>

        <div class="card">
          <h2>Summary</h2>
          <div class="form-group">
            <textarea [(ngModel)]="resumeData.summary" name="summary"></textarea>
          </div>
        </div>

        <div class="card">
          <h2>Experience <span class="drag-hint">(Drag to reorder)</span></h2>
          <div cdkDropList (cdkDropListDropped)="dropExperience($event)" class="experience-list">
            <div *ngFor="let exp of resumeData.experience; let i = index" 
                 cdkDrag 
                 class="experience-item drag-item"
                 [class.dragging]="false">
              <div class="drag-handle" cdkDragHandle>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="12" r="1"></circle>
                  <circle cx="9" cy="5" r="1"></circle>
                  <circle cx="9" cy="19" r="1"></circle>
                  <circle cx="15" cy="12" r="1"></circle>
                  <circle cx="15" cy="5" r="1"></circle>
                  <circle cx="15" cy="19" r="1"></circle>
                </svg>
              </div>
              <div class="experience-content">
                <div class="form-group">
                  <label>Title</label>
                  <input [(ngModel)]="exp.title" [name]="'exp-title-' + i">
                </div>
                <div class="form-group">
                  <label>Company</label>
                  <input [(ngModel)]="exp.company" [name]="'exp-company-' + i">
                </div>
                <div class="form-group">
                  <label>Start Date</label>
                  <input type="date" [(ngModel)]="exp.startDate" [name]="'exp-start-' + i">
                </div>
                <div class="form-group">
                  <label>End Date</label>
                  <input type="date" [(ngModel)]="exp.endDate" [name]="'exp-end-' + i">
                </div>
                <div class="form-group">
                  <label>Description</label>
                  <textarea [(ngModel)]="exp.description" [name]="'exp-desc-' + i"></textarea>
                </div>
                <button type="button" (click)="removeExperience(i)" class="btn btn-secondary">Remove</button>
              </div>
            </div>
          </div>
          <button type="button" (click)="addExperience()" class="btn btn-primary">Add Experience</button>
        </div>

        <div class="card">
          <h2>Education <span class="drag-hint">(Drag to reorder)</span></h2>
          <div cdkDropList (cdkDropListDropped)="dropEducation($event)" class="education-list">
            <div *ngFor="let edu of resumeData.education; let i = index" 
                 cdkDrag 
                 class="education-item drag-item">
              <div class="drag-handle" cdkDragHandle>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="12" r="1"></circle>
                  <circle cx="9" cy="5" r="1"></circle>
                  <circle cx="9" cy="19" r="1"></circle>
                  <circle cx="15" cy="12" r="1"></circle>
                  <circle cx="15" cy="5" r="1"></circle>
                  <circle cx="15" cy="19" r="1"></circle>
                </svg>
              </div>
              <div class="education-content">
                <div class="form-group">
                  <label>Degree</label>
                  <input [(ngModel)]="edu.degree" [name]="'edu-degree-' + i">
                </div>
                <div class="form-group">
                  <label>School</label>
                  <input [(ngModel)]="edu.school" [name]="'edu-school-' + i">
                </div>
                <div class="form-group">
                  <label>Year</label>
                  <input [(ngModel)]="edu.year" [name]="'edu-year-' + i">
                </div>
                <button type="button" (click)="removeEducation(i)" class="btn btn-secondary">Remove</button>
              </div>
            </div>
          </div>
          <button type="button" (click)="addEducation()" class="btn btn-primary">Add Education</button>
        </div>

        <div class="card">
          <h2>Skills</h2>
          <div class="form-group">
            <input [(ngModel)]="skillsInput" name="skills" placeholder="Comma-separated skills">
          </div>
        </div>

        <div class="card">
          <h2>AI Optimization</h2>
          <div class="form-group">
            <label>Job Description</label>
            <textarea [(ngModel)]="jobDescription" name="jobDescription" placeholder="Paste job description here"></textarea>
          </div>
          <button type="button" (click)="optimizeResume()" class="btn btn-primary">Optimize Resume</button>
        </div>

        <button type="submit" class="btn btn-primary">Save Resume</button>
        <button type="button" *ngIf="resumeId" (click)="downloadPdf()" class="btn btn-secondary">Download PDF</button>
      </form>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }
    .template-badge {
      background: #dbeafe;
      border: 1px solid #3b82f6;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 20px;
      color: #1e40af;
    }
    .template-badge strong {
      color: #1e3a8a;
    }
    .card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .drag-hint {
      font-size: 12px;
      font-weight: normal;
      color: #6b7280;
      font-style: italic;
    }
    .experience-list,
    .education-list {
      min-height: 50px;
    }
    .form-group {
      margin-bottom: 15px;
    }
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
      color: #374151;
    }
    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 14px;
    }
    .form-group textarea {
      min-height: 80px;
      resize: vertical;
    }
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      margin-right: 10px;
      margin-top: 10px;
    }
    .btn-primary {
      background: #2563eb;
      color: white;
    }
    .btn-primary:hover {
      background: #1d4ed8;
    }
    .btn-secondary {
      background: #6b7280;
      color: white;
    }
    .btn-secondary:hover {
      background: #4b5563;
    }
    .experience-item,
    .education-item {
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 15px;
      margin-bottom: 15px;
      background: #f9fafb;
      display: flex;
      gap: 15px;
      align-items: flex-start;
      cursor: move;
      transition: all 0.2s ease;
    }
    .drag-item {
      position: relative;
    }
    .drag-item:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      border-color: #3b82f6;
    }
    .drag-item.cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .drag-item.cdk-drag-placeholder {
      opacity: 0.4;
      background: #e5e7eb;
    }
    .drag-handle {
      cursor: grab;
      color: #9ca3af;
      padding: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border-radius: 4px;
      transition: all 0.2s ease;
    }
    .drag-handle:hover {
      background: #e5e7eb;
      color: #3b82f6;
    }
    .drag-handle:active {
      cursor: grabbing;
    }
    .experience-content,
    .education-content {
      flex: 1;
      width: 100%;
    }
    .experience-list.cdk-drop-list-dragging .drag-item:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .education-list.cdk-drop-list-dragging .drag-item:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `]
})
export class ResumeBuilderComponent implements OnInit {
  resumeId: string | null = null;
  templateId: string | null = null;
  selectedTemplate: any = null;
  resumeData: any = {
    personalInfo: { name: '', email: '', phone: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
  };
  skillsInput = '';
  jobDescription = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    this.resumeId = this.route.snapshot.paramMap.get('id');
    this.templateId = this.route.snapshot.queryParamMap.get('templateId');
    
    if (this.resumeId) {
      this.loadResume();
    } else if (this.templateId) {
      this.loadTemplate();
    }
  }

  loadResume() {
    this.http.get(`${API_URL}/resumes/${this.resumeId}`).subscribe((resume: any) => {
      this.resumeData = resume.content;
      this.skillsInput = resume.content.skills?.join(', ') || '';
      if (resume.templateId) {
        this.templateId = resume.templateId;
        this.loadTemplate();
      }
    });
  }

  loadTemplate() {
    if (!this.templateId) return;
    
    this.http.get(`${API_URL}/templates/${this.templateId}`).subscribe({
      next: (template: any) => {
        this.selectedTemplate = template;
        console.log('Template loaded:', template);
        
        // Prepopulate form with sample data from template
        if (template.config?.sampleData) {
          const sampleData = template.config.sampleData;
          this.resumeData = {
            personalInfo: { ...sampleData.personalInfo },
            summary: sampleData.summary || '',
            experience: sampleData.experience ? [...sampleData.experience] : [],
            education: sampleData.education ? [...sampleData.education] : [],
            skills: sampleData.skills ? [...sampleData.skills] : [],
          };
          this.skillsInput = sampleData.skills ? sampleData.skills.join(', ') : '';
        }
      },
      error: (err) => {
        console.error('Error loading template:', err);
      }
    });
  }

  addExperience() {
    this.resumeData.experience.push({ title: '', company: '', startDate: '', endDate: '', description: '' });
  }

  removeExperience(index: number) {
    this.resumeData.experience.splice(index, 1);
  }

  addEducation() {
    this.resumeData.education.push({ degree: '', school: '', year: '' });
  }

  removeEducation(index: number) {
    this.resumeData.education.splice(index, 1);
  }

  onSubmit() {
    this.resumeData.skills = this.skillsInput.split(',').map((s: string) => s.trim()).filter(Boolean);
    
    const payload: any = {
      title: `${this.resumeData.personalInfo.name || 'Resume'} - ${new Date().toLocaleDateString()}`,
      content: this.resumeData,
    };

    // Include templateId if one is selected
    if (this.templateId) {
      payload.templateId = this.templateId;
    }

    if (this.resumeId) {
      this.http.patch(`${API_URL}/resumes/${this.resumeId}`, payload).subscribe(() => {
        alert('Resume updated!');
      });
    } else {
      this.http.post(`${API_URL}/resumes`, payload).subscribe((resume: any) => {
        this.router.navigate(['/resume-builder', resume.id]);
      });
    }
  }

  optimizeResume() {
    if (!this.jobDescription || !this.resumeId) return;
    
    this.http.post(`${API_URL}/resumes/${this.resumeId}/optimize`, { jobDescription: this.jobDescription })
      .subscribe((optimization: any) => {
        alert('Optimization complete! Check recommendations.');
        console.log(optimization);
      });
  }

  downloadPdf() {
    if (!this.resumeId) return;
    window.open(`${API_URL}/resumes/${this.resumeId}/pdf`, '_blank');
  }

  dropExperience(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.resumeData.experience, event.previousIndex, event.currentIndex);
  }

  dropEducation(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.resumeData.education, event.previousIndex, event.currentIndex);
  }
}


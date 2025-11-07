import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-templates',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <h1>Resume Templates</h1>
      <div *ngIf="loading" class="loading">Loading templates...</div>
      <div *ngIf="error" class="error">{{ error }}</div>
      <div *ngIf="!loading && !error && templates.length === 0" class="empty-state">
        <p>No templates available at the moment.</p>
      </div>
      <div *ngIf="!loading && !error && templates.length > 0" class="templates-grid">
        <div *ngFor="let template of templates" class="card template-card">
          <div *ngIf="template.previewUrl" class="preview">
            <img 
              [src]="template.previewUrl" 
              [alt]="template.name + ' template preview'" 
              loading="lazy"
              (error)="onImageError($event)"
            />
          </div>
          <div class="template-info">
            <h3>{{ template.name }}</h3>
            <p class="template-description" *ngIf="template.config?.style">{{ getTemplateDescription(template) }}</p>
            <button (click)="selectTemplate(template.id)" class="btn btn-primary">
              Use Template
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    h1 {
      margin-bottom: 30px;
    }
    .loading, .error, .empty-state {
      text-align: center;
      padding: 40px;
      color: #666;
    }
    .error {
      color: #dc2626;
    }
    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    .template-card {
      text-align: center;
      padding: 0;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      background: white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .template-info {
      padding: 20px;
    }
    .template-card h3 {
      margin: 0 0 10px 0;
      color: #1f2937;
      font-size: 18px;
      font-weight: 600;
    }
    .template-description {
      margin: 0 0 15px 0;
      color: #6b7280;
      font-size: 14px;
      font-style: italic;
    }
    .preview {
      margin: 0;
      min-height: 300px;
      max-height: 400px;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      position: relative;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    .preview:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .template-card {
      transition: transform 0.2s ease;
    }
    .template-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .btn {
      padding: 10px 20px;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      margin-top: 15px;
    }
    .btn:hover {
      background: #1d4ed8;
    }
  `]
})
export class TemplatesComponent implements OnInit {
  templates: any[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadTemplates();
  }

  loadTemplates() {
    this.loading = true;
    this.error = null;
    this.http.get(`${API_URL}/templates`).subscribe({
      next: (templates: any) => {
        this.templates = templates;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading templates:', err);
        this.error = 'Failed to load templates. Please try again later.';
        this.loading = false;
      }
    });
  }

  selectTemplate(templateId: string) {
    // Navigate to resume builder with template ID as query parameter
    this.router.navigate(['/resume-builder'], { 
      queryParams: { templateId: templateId } 
    });
  }

  getTemplateDescription(template: any): string {
    const style = template.config?.style || '';
    const layout = template.config?.layout || '';
    
    const descriptions: { [key: string]: string } = {
      'executive': 'Professional layout perfect for executive positions',
      'minimalist': 'Clean and simple design for modern professionals',
      'creative': 'Bold and colorful for creative industries',
      'tech': 'Modern design optimized for tech professionals',
      'elegant': 'Classic and timeless design',
      'contemporary': 'Bold and eye-catching modern style'
    };
    
    return descriptions[style] || descriptions[layout] || 'Professional resume template';
  }

  onImageError(event: any) {
    // Fallback to a placeholder if image fails to load
    event.target.src = 'https://via.placeholder.com/400x600/f3f4f6/9ca3af?text=Template+Preview';
  }
}


import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <h1>Dashboard</h1>
      <div class="stats">
        <div class="card">
          <h3>Resumes</h3>
          <p class="stat-number">{{ resumeCount }}</p>
        </div>
        <div class="card">
          <h3>Cover Letters</h3>
          <p class="stat-number">{{ coverLetterCount }}</p>
        </div>
      </div>
      <div class="actions">
        <a routerLink="/resume-builder" class="btn btn-primary">Create New Resume</a>
        <a routerLink="/cover-letter" class="btn btn-primary">Create Cover Letter</a>
      </div>
      <div class="recent-resumes">
        <h2>Recent Resumes</h2>
        <div *ngFor="let resume of resumes" class="card">
          <h3>{{ resume.title }}</h3>
          <p>Updated: {{ resume.updatedAt | date }}</p>
          <a [routerLink]="['/resume-builder', resume.id]" class="btn btn-secondary">Edit</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-number {
      font-size: 2em;
      font-weight: bold;
      color: #007bff;
    }
    .actions {
      display: flex;
      gap: 15px;
      margin-bottom: 30px;
    }
    .actions a {
      text-decoration: none;
    }
  `]
})
export class DashboardComponent implements OnInit {
  resumeCount = 0;
  coverLetterCount = 0;
  resumes: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.http.get(`${API_URL}/resumes`).subscribe((resumes: any) => {
      this.resumes = resumes.slice(0, 5);
      this.resumeCount = resumes.length;
    });

    this.http.get(`${API_URL}/cover-letters`).subscribe((coverLetters: any) => {
      this.coverLetterCount = coverLetters.length;
    });
  }
}


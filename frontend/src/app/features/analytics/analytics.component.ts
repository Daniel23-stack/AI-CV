import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1>Analytics Dashboard</h1>
      <div *ngIf="dashboardStats" class="stats-grid">
        <div class="card">
          <h3>Resumes Created</h3>
          <p class="stat-number">{{ dashboardStats.resumesCreated }}</p>
        </div>
        <div class="card">
          <h3>Cover Letters Created</h3>
          <p class="stat-number">{{ dashboardStats.coverLettersCreated }}</p>
        </div>
        <div class="card">
          <h3>Total Events</h3>
          <p class="stat-number">{{ dashboardStats.recentActivity?.totalEvents || 0 }}</p>
        </div>
      </div>

      <div class="card" *ngIf="dashboardStats?.recentActivity">
        <h2>Activity by Type</h2>
        <div *ngFor="let eventType of getEventTypes()" class="activity-item">
          <strong>{{ eventType }}:</strong> {{ dashboardStats.recentActivity.eventsByType[eventType] || 0 }}
        </div>
      </div>

      <div class="card">
        <h2>Recent Activity</h2>
        <div *ngFor="let event of recentEvents" class="activity-item">
          <strong>{{ event.eventType }}</strong> - {{ event.timestamp | date }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid {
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
    .activity-item {
      padding: 10px;
      border-bottom: 1px solid #eee;
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  dashboardStats: any = null;
  recentEvents: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadAnalytics();
  }

  loadAnalytics() {
    this.http.get(`${API_URL}/analytics/dashboard`).subscribe((stats: any) => {
      this.dashboardStats = stats;
      this.recentEvents = stats.recentActivity?.recentEvents || [];
    });
  }

  getEventTypes(): string[] {
    if (!this.dashboardStats?.recentActivity?.eventsByType) return [];
    return Object.keys(this.dashboardStats.recentActivity.eventsByType);
  }
}


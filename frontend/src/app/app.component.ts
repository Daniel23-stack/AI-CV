import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="container">
        <h1>AI Resume Builder</h1>
        <div class="nav-links">
          <a routerLink="/dashboard">Dashboard</a>
          <a routerLink="/resume-builder">Resume Builder</a>
          <a routerLink="/cover-letter">Cover Letter</a>
          <a routerLink="/templates">Templates</a>
          <a routerLink="/subscription">Subscription</a>
          <a routerLink="/analytics">Analytics</a>
          <button *ngIf="!isAuthenticated" (click)="login()">Login</button>
          <button *ngIf="isAuthenticated" (click)="logout()">Logout</button>
        </div>
      </div>
    </nav>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .navbar {
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      padding: 15px 0;
      margin-bottom: 20px;
    }
    .navbar .container {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .nav-links {
      display: flex;
      gap: 20px;
      align-items: center;
    }
    .nav-links a {
      text-decoration: none;
      color: #333;
      font-weight: 500;
    }
    .nav-links button {
      padding: 8px 16px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
  `]
})
export class AppComponent {
  isAuthenticated = false;

  constructor(private authService: AuthService) {
    this.authService.currentUser$.subscribe((user) => {
      this.isAuthenticated = !!user;
    });
    this.isAuthenticated = this.authService.isAuthenticated();
  }

  login() {
    // Redirect handled by router
  }

  logout() {
    this.authService.logout();
  }
}


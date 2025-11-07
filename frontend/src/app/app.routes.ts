import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ResumeBuilderComponent } from './features/resume-builder/resume-builder.component';
import { CoverLetterComponent } from './features/cover-letter/cover-letter.component';
import { SubscriptionComponent } from './features/subscription/subscription.component';
import { AnalyticsComponent } from './features/analytics/analytics.component';
import { TemplatesComponent } from './features/templates/templates.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'resume-builder', component: ResumeBuilderComponent, canActivate: [authGuard] },
  { path: 'resume-builder/:id', component: ResumeBuilderComponent, canActivate: [authGuard] },
  { path: 'cover-letter', component: CoverLetterComponent, canActivate: [authGuard] },
  { path: 'templates', component: TemplatesComponent, canActivate: [authGuard] },
  { path: 'subscription', component: SubscriptionComponent, canActivate: [authGuard] },
  { path: 'analytics', component: AnalyticsComponent, canActivate: [authGuard] },
];


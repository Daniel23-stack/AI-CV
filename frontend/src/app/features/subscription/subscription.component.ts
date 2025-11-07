import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:3000';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1>Subscription Plans</h1>
      <div class="subscription-status" *ngIf="subscriptionStatus">
        <div class="card">
          <h2>Current Plan: {{ subscriptionStatus.tier }}</h2>
          <p *ngIf="subscriptionStatus.status">Status: {{ subscriptionStatus.status }}</p>
          <p *ngIf="subscriptionStatus.currentPeriodEnd">
            Renews: {{ subscriptionStatus.currentPeriodEnd | date }}
          </p>
        </div>
      </div>

      <div class="plans">
        <div class="card plan-card">
          <h2>Free</h2>
          <p class="price">$0/month</p>
          <ul>
            <li>3 Resumes</li>
            <li>Basic Templates</li>
            <li>Limited AI Optimizations</li>
          </ul>
        </div>

        <div class="card plan-card">
          <h2>Pro</h2>
          <p class="price">$9.99/month</p>
          <ul>
            <li>Unlimited Resumes</li>
            <li>All Templates</li>
            <li>Unlimited AI Optimizations</li>
            <li>Cover Letter Generation</li>
          </ul>
          <button (click)="subscribe('pro')" class="btn btn-primary">Subscribe</button>
        </div>

        <div class="card plan-card">
          <h2>Enterprise</h2>
          <p class="price">$29.99/month</p>
          <ul>
            <li>Everything in Pro</li>
            <li>Priority Support</li>
            <li>Custom Templates</li>
            <li>API Access</li>
          </ul>
          <button (click)="subscribe('enterprise')" class="btn btn-primary">Subscribe</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .plans {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    .plan-card {
      text-align: center;
    }
    .price {
      font-size: 2em;
      font-weight: bold;
      color: #007bff;
    }
    .plan-card ul {
      list-style: none;
      padding: 0;
      margin: 20px 0;
    }
    .plan-card li {
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
  `]
})
export class SubscriptionComponent implements OnInit {
  subscriptionStatus: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadStatus();
  }

  loadStatus() {
    this.http.get(`${API_URL}/subscriptions/status`).subscribe((status: any) => {
      this.subscriptionStatus = status;
    });
  }

  subscribe(plan: string) {
    // This would use actual Stripe price IDs
    const priceIds: any = {
      pro: 'price_pro_123',
      enterprise: 'price_enterprise_123',
    };

    this.http.post(`${API_URL}/subscriptions/create-checkout-session`, {
      priceId: priceIds[plan],
    }).subscribe((session: any) => {
      window.location.href = session.url;
    });
  }
}


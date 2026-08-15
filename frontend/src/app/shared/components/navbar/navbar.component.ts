import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="gm-navbar">
      <div class="gm-nav-container">
        <!-- Brand / Logo -->
        <div class="gm-brand">
          <div class="gm-brand-icon">
            <span class="gm-brand-glyph">GM</span>
          </div>
          <div class="gm-brand-text">
            <span class="gm-brand-title">GLOBUS MEDICAL</span>
            <span class="gm-brand-subtitle">Patient Transaction & Reporting System</span>
          </div>
        </div>

        <!-- Navigation Links (When Logged In) -->
        <nav *ngIf="authService.isLoggedIn()" class="gm-nav-links">
          <a 
            routerLink="/reports" 
            routerLinkActive="active" 
            class="gm-nav-link"
          >
            <span>Patient Reports</span>
          </a>
          <a 
            routerLink="/patients/new" 
            routerLinkActive="active" 
            class="gm-nav-link"
          >
            <span>+ New Patient Transaction</span>
          </a>
        </nav>

        <!-- User Profile & Logout -->
        <div *ngIf="authService.isLoggedIn()" class="gm-user-section">
          <div class="gm-user-info">
            <span class="gm-user-name">{{ authService.currentUser()?.fullName || authService.currentUser()?.username }}</span>
            <span 
              class="badge" 
              [ngClass]="authService.isAdmin() ? 'badge-crimson' : 'badge-teal'"
            >
              {{ authService.isAdmin() ? 'ADMINISTRATOR' : 'OPERATOR' }}
            </span>
          </div>
          <!-- Distinct High-Contrast Logout Button -->
          <button class="gm-logout-btn" (click)="onLogout()" title="Sign Out">
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .gm-navbar {
      background: #002f73;
      background: linear-gradient(135deg, #07192f 0%, #002f73 100%);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(0, 47, 115, 0.25);
      border-bottom: 2px solid #007c9f;
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .gm-nav-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0.75rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
    }
    .gm-brand {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      text-decoration: none;
      color: #ffffff;
    }
    .gm-brand-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #007c9f 0%, #0090b9 100%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0, 124, 159, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .gm-brand-glyph {
      color: #ffffff;
      font-weight: 900;
      font-size: 1.125rem;
      letter-spacing: -0.05em;
    }
    .gm-brand-text {
      display: flex;
      flex-direction: column;
    }
    .gm-brand-title {
      font-weight: 800;
      font-size: 1.125rem;
      letter-spacing: 0.08em;
      color: #ffffff;
      line-height: 1.1;
    }
    .gm-brand-subtitle {
      font-size: 0.6875rem;
      color: #b3e5f2;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      font-weight: 500;
    }
    .gm-nav-links {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .gm-nav-link {
      display: inline-flex;
      align-items: center;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      color: #e2e8f0 !important;
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.2s ease;
    }
    .gm-nav-link:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff !important;
      text-decoration: none;
    }
    .gm-nav-link.active {
      background: rgba(0, 124, 159, 0.45);
      color: #ffffff !important;
      border: 1px solid rgba(0, 124, 159, 0.8);
    }
    .gm-user-section {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .gm-user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.125rem;
    }
    .gm-user-name {
      font-size: 0.875rem;
      font-weight: 700;
      color: #ffffff;
    }
    .gm-logout-btn {
      background: #ffffff;
      color: #002f73;
      font-weight: 700;
      font-size: 0.8125rem;
      padding: 0.4rem 0.9rem;
      border-radius: 6px;
      border: 1px solid #ffffff;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .gm-logout-btn:hover {
      background: #e6f5f9;
      color: #002f73;
      border-color: #e6f5f9;
      transform: translateY(-1px);
    }
    @media (max-width: 768px) {
      .gm-brand-subtitle, .gm-user-info {
        display: none;
      }
      .gm-nav-container {
        padding: 0.5rem 1rem;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);

  onLogout() {
    this.authService.logout();
  }
}

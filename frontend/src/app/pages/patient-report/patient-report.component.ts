import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { LookupService } from '../../core/services/lookup.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import {
  PatientSummary,
  PatientResponse,
  ReportStatistics
} from '../../models/patient.model';
import { Country, State } from '../../models/lookup.model';
import { PatientDetailModalComponent } from '../patient-detail-modal/patient-detail-modal.component';

@Component({
  selector: 'app-patient-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    PatientDetailModalComponent
  ],
  template: `
    <div class="container">
      <!-- Page Header & Main Actions -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Patient Reports & Analytics</h1>
          <p class="page-subtitle">Search, filter, inspect, and export patient transaction records.</p>
        </div>
        <div class="header-actions">
          <button 
            type="button" 
            class="btn btn-secondary" 
            (click)="exportCsv()" 
            [disabled]="isExporting()"
          >
            <span>{{ isExporting() ? 'Exporting...' : 'Export CSV' }}</span>
          </button>

          <a routerLink="/patients/new" class="btn btn-primary new-patient-btn">
            <span>+ New Patient Transaction</span>
          </a>
        </div>
      </div>

      <!-- DEMOGRAPHIC STATS SUMMARY CARDS (Available to all operators) -->
      <div class="stats-grid">
        <!-- Stat Card 1: Total Patients -->
        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Total Registered</span>
            <span class="stat-value">{{ stats()?.totalPatients || 0 }}</span>
            <span class="stat-sub">Active Transactions</span>
          </div>
        </div>

        <!-- Stat Card 2: Gender Distribution -->
        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Gender Breakdown</span>
            <div class="gender-summary-text">
              <span>M: <strong>{{ stats()?.maleCount || 0 }}</strong></span>
              <span class="divider">|</span>
              <span>F: <strong>{{ stats()?.femaleCount || 0 }}</strong></span>
              <span *ngIf="(stats()?.otherCount || 0) > 0" class="divider">|</span>
              <span *ngIf="(stats()?.otherCount || 0) > 0">O: <strong>{{ stats()?.otherCount || 0 }}</strong></span>
            </div>
            <span class="stat-sub">Demographic Ratio</span>
          </div>
        </div>

        <!-- Stat Card 3: Regional States -->
        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">States Represented</span>
            <span class="stat-value">{{ stats()?.uniqueStatesCount || 0 }}</span>
            <span class="stat-sub">Across {{ stats()?.uniqueCountriesCount || 1 }} Countries</span>
          </div>
        </div>

        <!-- Stat Card 4: Average Age -->
        <div class="stat-card">
          <div class="stat-content">
            <span class="stat-label">Average Patient Age</span>
            <span class="stat-value">{{ stats()?.averageAge || 0 }} yrs</span>
            <span class="stat-sub">Calculated via DOB</span>
          </div>
        </div>
      </div>

      <!-- SECTION: Patient Transaction Table -->
      <div class="gm-card report-card">
        <!-- FILTER TOOLBAR -->
        <div class="toolbar">
          <div class="search-field">
            <input
              type="text"
              class="form-control toolbar-input"
              placeholder="Search by Name, Sequence ID, or City..."
              [(ngModel)]="searchKeyword"
              (keyup.enter)="onFilterChange()"
              (blur)="onFilterChange()"
            />
          </div>

          <div class="filter-controls">
            <!-- Gender Filter -->
            <select 
              class="form-select toolbar-select" 
              [(ngModel)]="selectedGender" 
              (change)="onFilterChange()"
            >
              <option value="ALL">All Genders</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>

            <!-- Country Filter -->
            <select 
              class="form-select toolbar-select" 
              [(ngModel)]="selectedCountryId" 
              (change)="onCountryFilterChange()"
            >
              <option [ngValue]="null">All Countries</option>
              <option *ngFor="let c of countries()" [ngValue]="c.id">
                {{ c.countryName }}
              </option>
            </select>

            <!-- State Filter -->
            <select 
              class="form-select toolbar-select" 
              [(ngModel)]="selectedStateId" 
              (change)="onFilterChange()"
            >
              <option [ngValue]="null">All States</option>
              <option *ngFor="let s of states()" [ngValue]="s.id">
                {{ s.stateName }}
              </option>
            </select>

            <button type="button" class="btn btn-secondary btn-sm" (click)="resetFilters()">
              Clear Filters
            </button>
          </div>
        </div>

        <!-- TABLE SECTION -->
        <div class="table-responsive">
          <table class="gm-table">
            <thead>
              <tr>
                <th (click)="changeSort('patientSequenceNumber')" class="sortable-th">
                  <span>Sequence ID</span>
                  <span class="sort-icon">{{ getSortIcon('patientSequenceNumber') }}</span>
                </th>
                <th (click)="changeSort('lastName')" class="sortable-th">
                  <span>Patient Name</span>
                  <span class="sort-icon">{{ getSortIcon('lastName') }}</span>
                </th>
                <th (click)="changeSort('age')" class="sortable-th">
                  <span>Age</span>
                  <span class="sort-icon">{{ getSortIcon('age') }}</span>
                </th>
                <th (click)="changeSort('gender')" class="sortable-th">
                  <span>Gender</span>
                  <span class="sort-icon">{{ getSortIcon('gender') }}</span>
                </th>
                <th (click)="changeSort('dateOfBirth')" class="sortable-th">
                  <span>Date of Birth</span>
                  <span class="sort-icon">{{ getSortIcon('dateOfBirth') }}</span>
                </th>
                <th>Residency</th>
                <th (click)="changeSort('createdAt')" class="sortable-th">
                  <span>Registered</span>
                  <span class="sort-icon">{{ getSortIcon('createdAt') }}</span>
                </th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              <!-- Loading Indicator -->
              <tr *ngIf="isLoading()">
                <td colspan="8" class="loading-cell">
                  <div class="table-spinner"></div>
                  <span>Loading records...</span>
                </td>
              </tr>

              <!-- Empty State -->
              <tr *ngIf="!isLoading() && patients().length === 0">
                <td colspan="8" class="empty-cell">
                  <div class="empty-title">No patient records found</div>
                  <div class="empty-subtitle">
                    Try adjusting your search criteria or register a new patient transaction.
                  </div>
                  <a routerLink="/patients/new" class="btn btn-primary btn-sm mt-2">
                    + Register New Patient
                  </a>
                </td>
              </tr>

              <!-- Patient Data Rows -->
              <tr *ngFor="let p of patients()">
                <td>
                  <span class="badge badge-navy seq-badge">{{ p.patientSequenceNumber }}</span>
                </td>
                <td>
                  <span class="patient-name font-bold">{{ p.fullName }}</span>
                </td>
                <td>
                  <span class="plain-cell-text">{{ p.age }} yrs</span>
                </td>
                <td>
                  <span class="plain-cell-text">{{ formatGender(p.gender) }}</span>
                </td>
                <td>
                  <span class="plain-cell-text">{{ p.dateOfBirth }}</span>
                </td>
                <td>
                  <div class="address-summary">
                    <span>{{ p.city }}, {{ p.stateName }}</span>
                    <small class="country-sub">{{ p.countryName }}</small>
                  </div>
                </td>
                <td>
                  <span class="plain-cell-text">{{ p.createdAt | date:'shortDate' }}</span>
                </td>
                <td class="text-right">
                  <div class="action-buttons">
                    <button 
                      type="button" 
                      class="btn btn-sm btn-secondary" 
                      (click)="viewDetails(p.id)"
                      title="View Patient Summary"
                    >
                      View
                    </button>
                    <a 
                      [routerLink]="['/patients', p.id, 'edit']" 
                      class="btn btn-sm btn-secondary"
                      title="Edit Record"
                    >
                      Edit
                    </a>
                    <!-- Delete Button: Protected RBAC action (Only for Admin) -->
                    <button 
                      *ngIf="authService.isAdmin()"
                      type="button" 
                      class="btn btn-sm btn-outline-danger" 
                      (click)="promptDelete(p)"
                      title="Delete Record"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- PAGINATION BAR -->
        <div class="pagination-bar">
          <div class="pagination-info">
            Showing 
            <strong>{{ getRecordRangeStart() }}</strong> to 
            <strong>{{ getRecordRangeEnd() }}</strong> of 
            <strong>{{ totalElements() }}</strong> records
          </div>

          <div class="pagination-controls">
            <button 
              type="button" 
              class="btn btn-secondary btn-sm" 
              [disabled]="currentPage() === 0 || isLoading()"
              (click)="changePage(currentPage() - 1)"
            >
              Previous
            </button>

            <span class="page-indicator">
              Page <strong>{{ currentPage() + 1 }}</strong> of <strong>{{ totalPages() || 1 }}</strong>
            </span>

            <button 
              type="button" 
              class="btn btn-secondary btn-sm" 
              [disabled]="currentPage() >= totalPages() - 1 || isLoading()"
              (click)="changePage(currentPage() + 1)"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- DETAIL / PRINTABLE SUMMARY MODAL -->
    <app-patient-detail-modal
      *ngIf="selectedPatientDetail()"
      [patient]="selectedPatientDetail()"
      (close)="selectedPatientDetail.set(null)"
    ></app-patient-detail-modal>

    <!-- SLEEK RBAC DELETE CONFIRMATION MODAL (ADMIN ONLY) -->
    <div *ngIf="patientToDelete()" class="modal-backdrop" (click)="patientToDelete.set(null)">
      <div class="modal-dialog delete-modal-card" (click)="$event.stopPropagation()">
        <div class="modal-top">
          <div class="warning-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="warning-icon-svg" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <h2 class="modal-title-sleek">Delete Patient Record</h2>
          <p class="modal-desc">
            Are you sure you want to permanently delete the patient record for:
          </p>
        </div>

        <div class="delete-patient-preview">
          <div class="preview-name">{{ patientToDelete()?.fullName }}</div>
          <div class="preview-meta">
            <span class="badge badge-navy">{{ patientToDelete()?.patientSequenceNumber }}</span>
            <span class="preview-loc">{{ patientToDelete()?.city }}, {{ patientToDelete()?.stateName }}</span>
          </div>
        </div>

        <div class="modal-actions-sleek">
          <button 
            type="button" 
            class="btn btn-secondary btn-cancel-sleek" 
            (click)="patientToDelete.set(null)"
            [disabled]="isDeleting()"
          >
            Cancel
          </button>
          <button 
            type="button" 
            class="btn btn-danger btn-delete-sleek" 
            (click)="confirmDelete()"
            [disabled]="isDeleting()"
          >
            <span>{{ isDeleting() ? 'Deleting...' : 'Delete Permanently' }}</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
    }
    .page-title {
      font-size: 1.625rem;
      font-weight: 800;
      color: #002f73;
    }
    .page-subtitle {
      font-size: 0.875rem;
      color: #475569;
      margin-top: 0.25rem;
    }
    .header-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .new-patient-btn {
      color: #ffffff !important;
      background: #007c9f;
    }
    .new-patient-btn:hover {
      background: #006380 !important;
      color: #ffffff !important;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1.25rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
      transition: all 0.2s ease;
    }
    .stat-card:hover {
      box-shadow: 0 4px 10px rgba(0, 47, 115, 0.08);
      transform: translateY(-2px);
    }
    .stat-content {
      display: flex;
      flex-direction: column;
    }
    .stat-label {
      font-size: 0.75rem;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .stat-value {
      font-size: 1.5rem;
      font-weight: 800;
      color: #002f73;
      line-height: 1.1;
      margin: 0.25rem 0;
    }
    .gender-summary-text {
      font-size: 0.9375rem;
      font-weight: 600;
      color: #002f73;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0.25rem 0;
    }
    .divider {
      color: #cbd5e1;
    }
    .stat-sub {
      font-size: 0.6875rem;
      color: #94a3b8;
    }
    .report-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
      margin-bottom: 1.5rem;
    }
    .toolbar {
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
      justify-content: space-between;
    }
    .search-field {
      flex: 1;
      min-width: 260px;
    }
    .toolbar-input {
      background: #ffffff;
    }
    .filter-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
    }
    .toolbar-select {
      width: auto;
      min-width: 140px;
      background-color: #ffffff;
    }
    .sortable-th {
      cursor: pointer;
      user-select: none;
    }
    .sortable-th:hover {
      background-color: #f1f5f9;
      color: #007c9f;
    }
    .sort-icon {
      margin-left: 0.25rem;
      font-size: 0.75rem;
      color: #007c9f;
    }
    .font-bold {
      font-weight: 700;
    }
    .patient-name {
      color: #002f73;
    }
    .plain-cell-text {
      color: #334155;
      font-size: 0.875rem;
    }
    .address-summary {
      display: flex;
      flex-direction: column;
    }
    .country-sub {
      color: #94a3b8;
      font-size: 0.75rem;
    }
    .action-buttons {
      display: flex;
      gap: 0.375rem;
      justify-content: flex-end;
    }
    .text-right {
      text-align: right;
    }
    .loading-cell, .empty-cell {
      padding: 3rem 1rem !important;
      text-align: center;
    }
    .table-spinner {
      width: 24px;
      height: 24px;
      border: 3px solid #e2e8f0;
      border-top-color: #007c9f;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
      margin: 0 auto 0.75rem;
    }
    .empty-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #002f73;
    }
    .empty-subtitle {
      font-size: 0.8125rem;
      color: #64748b;
    }
    .mt-2 {
      margin-top: 0.75rem;
    }
    .pagination-bar {
      padding: 0.875rem 1.25rem;
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .pagination-info {
      font-size: 0.8125rem;
      color: #64748b;
    }
    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .page-indicator {
      font-size: 0.8125rem;
      color: #475569;
    }

    /* SLEEK DELETE MODAL STYLES */
    .delete-modal-card {
      max-width: 440px;
      padding: 2rem;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .warning-circle {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: #fee2e2;
      color: #ae172b;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
    }
    .warning-icon-svg {
      width: 28px;
      height: 28px;
    }
    .modal-title-sleek {
      font-size: 1.25rem;
      font-weight: 800;
      color: #1e293b;
      margin-bottom: 0.5rem;
    }
    .modal-desc {
      font-size: 0.875rem;
      color: #64748b;
      line-height: 1.4;
      margin-bottom: 1.25rem;
    }
    .delete-patient-preview {
      width: 100%;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 0.875rem 1rem;
      margin-bottom: 1.5rem;
      text-align: center;
    }
    .preview-name {
      font-weight: 700;
      font-size: 1rem;
      color: #002f73;
      margin-bottom: 0.35rem;
    }
    .preview-meta {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-size: 0.75rem;
    }
    .preview-loc {
      color: #64748b;
    }
    .modal-actions-sleek {
      display: flex;
      gap: 0.75rem;
      width: 100%;
    }
    .btn-cancel-sleek {
      flex: 1;
      padding: 0.7rem;
      font-weight: 600;
    }
    .btn-delete-sleek {
      flex: 1;
      padding: 0.7rem;
      font-weight: 700;
      background: #ae172b;
      border-color: #ae172b;
    }
    .btn-delete-sleek:hover {
      background: #901223 !important;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class PatientReportComponent implements OnInit {
  private patientService = inject(PatientService);
  private lookupService = inject(LookupService);
  private toastService = inject(ToastService);
  authService = inject(AuthService);

  patients = signal<PatientSummary[]>([]);
  stats = signal<ReportStatistics | null>(null);
  isLoading = signal<boolean>(false);
  isExporting = signal<boolean>(false);
  isDeleting = signal<boolean>(false);

  // Pagination & Sorting State
  currentPage = signal<number>(0);
  pageSize = signal<number>(10);
  totalPages = signal<number>(0);
  totalElements = signal<number>(0);
  sortField = signal<string>('id');
  sortDirection = signal<'asc' | 'desc'>('desc');

  // Filter State
  searchKeyword: string = '';
  selectedGender: string = 'ALL';
  selectedCountryId: number | null = null;
  selectedStateId: number | null = null;

  countries = signal<Country[]>([]);
  states = signal<State[]>([]);

  // Modal State
  selectedPatientDetail = signal<PatientResponse | null>(null);
  patientToDelete = signal<PatientSummary | null>(null);

  ngOnInit() {
    this.loadStats();
    this.loadLookups();
    this.loadPatients();
  }

  loadStats() {
    this.patientService.getStatistics().subscribe({
      next: (data) => this.stats.set(data),
      error: () => console.warn('Could not load statistics')
    });
  }

  loadLookups() {
    this.lookupService.getCountries().subscribe({
      next: (data) => this.countries.set(data)
    });
    this.lookupService.getStatesByCountry().subscribe({
      next: (data) => this.states.set(data)
    });
  }

  onCountryFilterChange() {
    this.selectedStateId = null;
    if (this.selectedCountryId) {
      this.lookupService.getStatesByCountry(this.selectedCountryId).subscribe({
        next: (data) => this.states.set(data)
      });
    } else {
      this.lookupService.getStatesByCountry().subscribe({
        next: (data) => this.states.set(data)
      });
    }
    this.onFilterChange();
  }

  loadPatients() {
    this.isLoading.set(true);
    const sortParam = `${this.sortField()},${this.sortDirection()}`;

    this.patientService.getPatients(
      this.searchKeyword,
      this.selectedStateId || undefined,
      this.selectedCountryId || undefined,
      this.selectedGender !== 'ALL' ? this.selectedGender : undefined,
      this.currentPage(),
      this.pageSize(),
      sortParam
    ).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.patients.set(response.content);
        this.totalPages.set(response.totalPages);
        this.totalElements.set(response.totalElements);
      },
      error: () => {
        this.isLoading.set(false);
        this.toastService.error('Failed to load patient records.');
      }
    });
  }

  onFilterChange() {
    this.currentPage.set(0);
    this.loadPatients();
  }

  resetFilters() {
    this.searchKeyword = '';
    this.selectedGender = 'ALL';
    this.selectedCountryId = null;
    this.selectedStateId = null;
    this.currentPage.set(0);
    this.loadLookups();
    this.loadPatients();
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.loadPatients();
  }

  changeSort(field: string) {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.loadPatients();
  }

  getSortIcon(field: string): string {
    if (this.sortField() !== field) return '↕';
    return this.sortDirection() === 'asc' ? '▲' : '▼';
  }

  getRecordRangeStart(): number {
    if (this.totalElements() === 0) return 0;
    return this.currentPage() * this.pageSize() + 1;
  }

  getRecordRangeEnd(): number {
    return Math.min((this.currentPage() + 1) * this.pageSize(), this.totalElements());
  }

  formatGender(gender: string): string {
    if (!gender) return '-';
    if (gender === 'MALE') return 'Male';
    if (gender === 'FEMALE') return 'Female';
    if (gender === 'OTHER') return 'Other';
    if (gender === 'PREFER_NOT_TO_SAY') return 'Prefer not to say';
    return gender;
  }

  viewDetails(id: number) {
    this.patientService.getPatientById(id).subscribe({
      next: (data) => this.selectedPatientDetail.set(data),
      error: () => this.toastService.error('Unable to fetch complete patient details.')
    });
  }

  promptDelete(patient: PatientSummary) {
    this.patientToDelete.set(patient);
  }

  confirmDelete() {
    const target = this.patientToDelete();
    if (!target) return;

    this.isDeleting.set(true);
    this.patientService.deletePatient(target.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.patientToDelete.set(null);
        this.toastService.success(`Patient ${target.fullName} deleted successfully.`);
        this.loadPatients();
        this.loadStats();
      },
      error: (err) => {
        this.isDeleting.set(false);
        if (err.status === 403) {
          this.toastService.error('Permission Denied: Only users with ROLE_ADMIN can delete patient records.', 'Forbidden (403)');
        } else {
          this.toastService.error('Failed to delete patient record.');
        }
        this.patientToDelete.set(null);
      }
    });
  }

  exportCsv() {
    this.isExporting.set(true);
    this.patientService.downloadCsvReport().subscribe({
      next: (blob) => {
        this.isExporting.set(false);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Globus_Medical_Patient_Report_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.success('CSV Patient Report exported successfully.');
      },
      error: () => {
        this.isExporting.set(false);
        this.toastService.error('Failed to export CSV report.');
      }
    });
  }
}

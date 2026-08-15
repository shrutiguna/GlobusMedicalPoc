import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientResponse } from '../../models/patient.model';

@Component({
  selector: 'app-patient-detail-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop" (click)="onClose()">
      <div class="modal-dialog" (click)="$event.stopPropagation()">
        <!-- Modal Header -->
        <div class="modal-header">
          <div class="header-left">
            <div class="patient-avatar">
              <span>{{ getInitials() }}</span>
            </div>
            <div>
              <h2 class="modal-title">{{ patient?.fullName }}</h2>
              <span class="badge badge-navy seq-badge">{{ patient?.patientSequenceNumber }}</span>
            </div>
          </div>
          <button type="button" class="btn-close" (click)="onClose()" title="Close">
            <svg viewBox="0 0 20 20" fill="currentColor" class="icon-close">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>

        <!-- Printable Patient Record Content -->
        <div class="modal-body printable-patient-record">
          <!-- Print Only Clinical Document Header -->
          <div class="print-header">
            <div class="print-brand">
              <span class="print-logo-text">GLOBUS MEDICAL</span>
              <span class="print-doc-title">Confidential Patient Transaction & Summary Report</span>
            </div>
            <div class="print-meta">
              <span>Print Date: {{ todayDate }}</span>
              <span>Sequence ID: <strong>{{ patient?.patientSequenceNumber }}</strong></span>
            </div>
          </div>

          <!-- Section: Demographic Overview -->
          <div class="info-card">
            <h3 class="info-card-title">Demographic Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Full Name</span>
                <span class="info-value">{{ patient?.fullName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Age</span>
                <span class="info-value font-bold">{{ patient?.age }} Years</span>
              </div>
              <div class="info-item">
                <span class="info-label">Date of Birth</span>
                <span class="info-value">{{ patient?.dateOfBirth }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Gender</span>
                <span class="info-value">{{ formatGender(patient?.gender) }}</span>
              </div>
            </div>
          </div>

          <!-- Section: Address & Residency -->
          <div class="info-card">
            <h3 class="info-card-title">Address & Residency</h3>
            <div class="info-grid">
              <div class="info-item full-width">
                <span class="info-label">Street Address</span>
                <span class="info-value">{{ patient?.address?.streetAddress }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">City</span>
                <span class="info-value">{{ patient?.address?.city }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">State / Province</span>
                <span class="info-value">{{ patient?.address?.stateName || patient?.address?.customStateName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Country</span>
                <span class="info-value">{{ patient?.address?.countryName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Zip / Postal Code</span>
                <span class="info-value">{{ patient?.address?.zipCode }}</span>
              </div>
            </div>
          </div>

          <!-- Section: Special Interests & Hobbies -->
          <div class="info-card">
            <h3 class="info-card-title">Special Interests & Hobbies</h3>
            <div class="hobbies-container">
              <span *ngFor="let h of patient?.hobbies" class="badge badge-teal hobby-pill">
                {{ h.name }}
              </span>
              <span *ngIf="!patient?.hobbies || patient?.hobbies?.length === 0" class="text-muted">
                No hobbies recorded
              </span>
            </div>
          </div>

          <!-- Section: Audit Traceability -->
          <div class="info-card audit-card">
            <h3 class="info-card-title">Audit & System Metadata</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Created By</span>
                <span class="info-value">{{ patient?.createdBy || 'SYSTEM' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Created Timestamp</span>
                <span class="info-value">{{ patient?.createdAt | date:'medium' }}</span>
              </div>
              <div *ngIf="patient?.updatedAt" class="info-item">
                <span class="info-label">Last Updated</span>
                <span class="info-value">{{ patient?.updatedAt | date:'medium' }} (by {{ patient?.updatedBy || 'admin' }})</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer Actions (Hidden on Print) -->
        <div class="modal-footer no-print">
          <button type="button" class="btn btn-secondary" (click)="onClose()">
            Close
          </button>
          <button type="button" class="btn btn-navy" (click)="onPrint()">
            Print Patient Summary
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .patient-avatar {
      width: 46px;
      height: 46px;
      background: linear-gradient(135deg, #002f73 0%, #007c9f 100%);
      color: #ffffff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.125rem;
      box-shadow: 0 2px 6px rgba(0, 47, 115, 0.25);
    }
    .modal-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #002f73;
      line-height: 1.2;
    }
    .seq-badge {
      margin-top: 0.25rem;
      font-size: 0.75rem;
    }
    .btn-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 0.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-close:hover {
      color: #1e293b;
    }
    .icon-close {
      width: 20px;
      height: 20px;
    }
    .modal-body {
      padding: 1.5rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .print-header {
      display: none;
    }
    .info-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 1rem 1.25rem;
    }
    .audit-card {
      background: #f8fafc;
      border-color: #e2e8f0;
    }
    .info-card-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: #002f73;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.75rem;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 0.375rem;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem 1.25rem;
    }
    .full-width {
      grid-column: span 2;
    }
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }
    .info-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
    }
    .info-value {
      font-size: 0.875rem;
      color: #1e293b;
      font-weight: 500;
    }
    .font-bold {
      font-weight: 700;
    }
    .hobbies-container {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .hobby-pill {
      font-size: 0.8125rem;
      padding: 0.35rem 0.75rem;
    }
    .modal-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }

    /* Print Custom Layout */
    @media print {
      .print-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2px solid #002f73;
        padding-bottom: 12px;
        margin-bottom: 16px;
      }
      .print-logo-text {
        font-size: 1.5rem;
        font-weight: 900;
        color: #002f73;
        display: block;
      }
      .print-doc-title {
        font-size: 0.875rem;
        color: #64748b;
      }
      .print-meta {
        font-size: 0.75rem;
        text-align: right;
        display: flex;
        flex-direction: column;
      }
      .info-card {
        border: 1px solid #cbd5e1;
        break-inside: avoid;
        margin-bottom: 12px;
      }
    }
  `]
})
export class PatientDetailModalComponent {
  @Input() patient: PatientResponse | null = null;
  @Output() close = new EventEmitter<void>();

  todayDate: string = new Date().toLocaleDateString();

  getInitials(): string {
    if (!this.patient) return 'GM';
    const first = this.patient.firstName?.charAt(0) || '';
    const last = this.patient.lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  formatGender(gender?: string): string {
    if (!gender) return '-';
    if (gender === 'MALE') return 'Male';
    if (gender === 'FEMALE') return 'Female';
    if (gender === 'OTHER') return 'Other';
    if (gender === 'PREFER_NOT_TO_SAY') return 'Prefer not to say';
    return gender;
  }

  onClose() {
    this.close.emit();
  }

  onPrint() {
    window.print();
  }
}

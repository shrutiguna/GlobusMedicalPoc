import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { LookupService } from '../../core/services/lookup.service';
import { ToastService } from '../../core/services/toast.service';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select/searchable-select.component';
import { MultiSelectComponent } from '../../shared/components/multi-select/multi-select.component';
import { PatientRequest } from '../../models/patient.model';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    SearchableSelectComponent,
    MultiSelectComponent
  ],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            {{ isEditMode() ? 'Edit Patient Transaction' : 'New Patient Transaction' }}
          </h1>
          <p class="page-subtitle">
            Enter patient demographic data, address information, and special interests.
          </p>
        </div>
        <div class="header-actions">
          <a routerLink="/reports" class="btn btn-secondary">
            <span>Back to Patient Reports</span>
          </a>
        </div>
      </div>

      <div class="gm-card form-card">
        <div class="form-card-header">
          <div class="header-badge">
            <span class="step-num">Step 1</span>
            <span class="step-text">Patient Demographics & Address Information</span>
          </div>
          <span *ngIf="isEditMode()" class="badge badge-navy">
            Sequence ID: {{ existingSequenceNumber() }}
          </span>
        </div>

        <form [formGroup]="patientForm" (ngSubmit)="onSubmit()" class="patient-form">
          <!-- SECTION 1: Personal Demographics -->
          <div class="form-section">
            <h2 class="section-title">
              <span>1. Personal Information</span>
            </h2>

            <div class="form-row form-row-3">
              <div class="form-group">
                <label class="form-label" for="firstName">
                  First Name <span class="required-star">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  formControlName="firstName"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('firstName')"
                  placeholder="First Name"
                />
                <div *ngIf="isFieldInvalid('firstName')" class="invalid-feedback">
                  First name is required (max 60 characters)
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="middleName">Middle Name</label>
                <input
                  type="text"
                  id="middleName"
                  formControlName="middleName"
                  class="form-control"
                  placeholder="Middle Name (optional)"
                />
              </div>

              <div class="form-group">
                <label class="form-label" for="lastName">
                  Last Name <span class="required-star">*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  formControlName="lastName"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('lastName')"
                  placeholder="Last Name"
                />
                <div *ngIf="isFieldInvalid('lastName')" class="invalid-feedback">
                  Last name is required (max 60 characters)
                </div>
              </div>
            </div>

            <div class="form-row form-row-3">
              <!-- Date of Birth (Triggers Auto Age Calculation) -->
              <div class="form-group">
                <label class="form-label" for="dateOfBirth">
                  Date of Birth <span class="required-star">*</span>
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  formControlName="dateOfBirth"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('dateOfBirth')"
                  [max]="maxDate"
                  (change)="onDobChange()"
                />
                <div *ngIf="isFieldInvalid('dateOfBirth')" class="invalid-feedback">
                  Valid date of birth is required
                </div>
              </div>

              <!-- Age Field (Auto-calculated but editable) -->
              <div class="form-group">
                <label class="form-label" for="age">
                  Age <span class="required-star">*</span>
                </label>
                <input
                  type="number"
                  id="age"
                  formControlName="age"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('age')"
                  min="0"
                  max="150"
                  placeholder="Age"
                />
                <div *ngIf="isFieldInvalid('age')" class="invalid-feedback">
                  Age must be between 0 and 150
                </div>
              </div>

              <!-- Gender Selection -->
              <div class="form-group">
                <label class="form-label" for="gender">
                  Gender <span class="required-star">*</span>
                </label>
                <select
                  id="gender"
                  formControlName="gender"
                  class="form-select"
                  [class.is-invalid]="isFieldInvalid('gender')"
                >
                  <option value="" disabled>Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer Not to Say</option>
                </select>
                <div *ngIf="isFieldInvalid('gender')" class="invalid-feedback">
                  Please select a gender option
                </div>
              </div>
            </div>

            <!-- Hobbies Multi-Select Component with Custom Hobby Add -->
            <div class="form-group">
              <label class="form-label">
                Hobbies & Special Interests (Multi-Select)
              </label>
              <app-multi-select
                [options]="hobbyOptions()"
                placeholder="Select hobbies or type custom..."
                formControlName="hobbyIds"
                (customHobbiesChange)="onCustomHobbiesChange($event)"
              ></app-multi-select>
            </div>
          </div>

          <!-- SECTION 2: Address Information -->
          <div class="form-section" formGroupName="address">
            <h2 class="section-title">
              <span>2. Address & Residency Details</span>
            </h2>

            <div class="form-group">
              <label class="form-label" for="streetAddress">
                Street Address <span class="required-star">*</span>
              </label>
              <input
                type="text"
                id="streetAddress"
                formControlName="streetAddress"
                class="form-control"
                [class.is-invalid]="isAddressFieldInvalid('streetAddress')"
                placeholder="Street Address"
              />
              <div *ngIf="isAddressFieldInvalid('streetAddress')" class="invalid-feedback">
                Street address is required
              </div>
            </div>

            <div class="form-row form-row-2">
              <div class="form-group">
                <label class="form-label" for="city">
                  City <span class="required-star">*</span>
                </label>
                <input
                  type="text"
                  id="city"
                  formControlName="city"
                  class="form-control"
                  [class.is-invalid]="isAddressFieldInvalid('city')"
                  placeholder="City"
                />
                <div *ngIf="isAddressFieldInvalid('city')" class="invalid-feedback">
                  City is required
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="zipCode">
                  Zip / Postal Code <span class="required-star">*</span>
                </label>
                <input
                  type="text"
                  id="zipCode"
                  formControlName="zipCode"
                  class="form-control"
                  [class.is-invalid]="isAddressFieldInvalid('zipCode')"
                  placeholder="Zip / Postal Code"
                />
                <div *ngIf="isAddressFieldInvalid('zipCode')" class="invalid-feedback">
                  Zip / Postal code is required
                </div>
              </div>
            </div>

            <div class="form-row form-row-2">
              <!-- Searchable Country Dropdown -->
              <div class="form-group">
                <label class="form-label">
                  Country <span class="required-star">*</span>
                </label>
                <app-searchable-select
                  [options]="countryOptions()"
                  placeholder="Search and select country..."
                  searchPlaceholder="Type country name..."
                  formControlName="countryId"
                  [isInvalid]="isAddressFieldInvalid('countryId')"
                  (selectionChange)="onCountryChange($event)"
                ></app-searchable-select>
                <div *ngIf="isAddressFieldInvalid('countryId')" class="invalid-feedback">
                  Please select a country
                </div>
              </div>

              <!-- Cascading Searchable State Dropdown with Custom State fallback -->
              <div class="form-group">
                <div class="state-label-row">
                  <label class="form-label mb-0">
                    State / Province <span class="required-star">*</span>
                  </label>
                  <button 
                    *ngIf="selectedCountryId()" 
                    type="button" 
                    class="btn-toggle-custom" 
                    (click)="toggleCustomState()"
                  >
                    {{ isCustomState() ? 'Select from list' : 'State not listed? Enter manually' }}
                  </button>
                </div>

                <!-- Standard State Searchable Dropdown -->
                <div *ngIf="!isCustomState()">
                  <app-searchable-select
                    [options]="stateOptions()"
                    [placeholder]="selectedCountryId() ? 'Search and select state...' : 'Select a country first'"
                    searchPlaceholder="Type state name..."
                    formControlName="stateId"
                    [disabled]="!selectedCountryId()"
                    [isInvalid]="isAddressFieldInvalid('stateId') && !isCustomState()"
                  ></app-searchable-select>
                  <div *ngIf="isAddressFieldInvalid('stateId') && !isCustomState()" class="invalid-feedback">
                    Please select a state
                  </div>
                </div>

                <!-- Custom State Manual Input -->
                <div *ngIf="isCustomState()">
                  <input
                    type="text"
                    formControlName="customStateName"
                    class="form-control"
                    placeholder="Enter state / province name"
                    [class.is-invalid]="isAddressFieldInvalid('customStateName')"
                  />
                  <div *ngIf="isAddressFieldInvalid('customStateName')" class="invalid-feedback">
                    Please enter state name
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- FORM ACTIONS -->
          <div class="form-actions">
            <button 
              type="button" 
              class="btn btn-secondary" 
              (click)="onReset()" 
              [disabled]="isSubmitting()"
            >
              Reset
            </button>

            <button 
              type="submit" 
              class="btn btn-primary submit-btn" 
              [disabled]="patientForm.invalid || isSubmitting()"
            >
              <span *ngIf="isSubmitting()" class="spinner"></span>
              <span>{{ isSubmitting() ? 'Saving...' : (isEditMode() ? 'Update Record' : 'Save Patient Transaction') }}</span>
            </button>
          </div>
        </form>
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
    .form-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
    .form-card-header {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 1rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-badge {
      display: flex;
      align-items: center;
      gap: 0.625rem;
    }
    .step-num {
      background: #007c9f;
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }
    .step-text {
      font-weight: 700;
      font-size: 0.875rem;
      color: #002f73;
    }
    .patient-form {
      padding: 1.75rem 1.5rem;
    }
    .form-section {
      margin-bottom: 2rem;
      padding-bottom: 1.75rem;
      border-bottom: 1px solid #f1f5f9;
    }
    .form-section:last-of-type {
      border-bottom: none;
      margin-bottom: 1rem;
    }
    .section-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #002f73;
      margin-bottom: 1.25rem;
    }
    .form-row {
      display: grid;
      gap: 1.25rem;
    }
    .form-row-2 {
      grid-template-columns: 1fr;
    }
    .form-row-3 {
      grid-template-columns: 1fr;
    }
    @media (min-width: 768px) {
      .form-row-2 {
        grid-template-columns: 1fr 1fr;
      }
      .form-row-3 {
        grid-template-columns: 1fr 1fr 1fr;
      }
    }
    .state-label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.375rem;
    }
    .mb-0 {
      margin-bottom: 0;
    }
    .btn-toggle-custom {
      background: transparent;
      border: none;
      color: #007c9f;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      padding: 0;
      text-decoration: underline;
    }
    .btn-toggle-custom:hover {
      color: #002f73;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e2e8f0;
    }
    .submit-btn {
      min-width: 200px;
    }
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.4);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class PatientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private lookupService = inject(LookupService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  patientForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(60)]],
    middleName: ['', [Validators.maxLength(60)]],
    lastName: ['', [Validators.required, Validators.maxLength(60)]],
    age: [null, [Validators.required, Validators.min(0), Validators.max(150)]],
    dateOfBirth: ['', [Validators.required]],
    gender: ['', [Validators.required]],
    hobbyIds: [[]],
    address: this.fb.group({
      streetAddress: ['', [Validators.required]],
      city: ['', [Validators.required]],
      stateId: [null],
      customStateName: [''],
      countryId: [null, [Validators.required]],
      zipCode: ['', [Validators.required]]
    })
  });

  isEditMode = signal<boolean>(false);
  editPatientId = signal<number | null>(null);
  existingSequenceNumber = signal<string>('');
  isSubmitting = signal<boolean>(false);
  isCustomState = signal<boolean>(false);
  customHobbiesList = signal<string[]>([]);

  countryOptions = signal<SelectOption[]>([]);
  stateOptions = signal<SelectOption[]>([]);
  hobbyOptions = signal<SelectOption[]>([]);
  selectedCountryId = signal<number | null>(null);

  maxDate: string = new Date().toISOString().split('T')[0];

  ngOnInit() {
    this.loadLookups();
    this.checkEditMode();
  }

  private loadLookups() {
    this.lookupService.getCountries().subscribe({
      next: (countries) => {
        this.countryOptions.set(
          countries.map(c => ({
            id: c.id,
            label: c.countryName,
            subLabel: c.countryCode
          }))
        );
      }
    });

    this.lookupService.getHobbies().subscribe({
      next: (hobbies) => {
        this.hobbyOptions.set(
          hobbies.map(h => ({
            id: h.id,
            label: h.name
          }))
        );
      }
    });
  }

  onCustomHobbiesChange(customs: string[]) {
    this.customHobbiesList.set(customs);
  }

  onCountryChange(countryId: any) {
    const numId = countryId ? Number(countryId) : null;
    this.selectedCountryId.set(numId);
    this.patientForm.get('address.stateId')?.setValue(null);
    this.patientForm.get('address.customStateName')?.setValue('');

    if (numId) {
      this.lookupService.getStatesByCountry(numId).subscribe({
        next: (states) => {
          this.stateOptions.set(
            states.map(s => ({
              id: s.id,
              label: s.stateName,
              subLabel: s.stateCode
            }))
          );
        }
      });
    } else {
      this.stateOptions.set([]);
    }
  }

  toggleCustomState() {
    const nextState = !this.isCustomState();
    this.isCustomState.set(nextState);
    if (nextState) {
      this.patientForm.get('address.stateId')?.setValue(null);
    } else {
      this.patientForm.get('address.customStateName')?.setValue('');
    }
  }

  onDobChange() {
    const dobValue = this.patientForm.get('dateOfBirth')?.value;
    if (dobValue) {
      const birthDate = new Date(dobValue);
      const today = new Date();

      if (!isNaN(birthDate.getTime()) && birthDate <= today) {
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          calculatedAge--;
        }
        if (calculatedAge >= 0) {
          this.patientForm.get('age')?.setValue(calculatedAge);
          this.patientForm.get('age')?.markAsDirty();
        }
      }
    }
  }

  private checkEditMode() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const patientId = Number(idParam);
      this.isEditMode.set(true);
      this.editPatientId.set(patientId);

      this.patientService.getPatientById(patientId).subscribe({
        next: (patient) => {
          this.existingSequenceNumber.set(patient.patientSequenceNumber);
          
          if (patient.address?.countryId) {
            this.onCountryChange(patient.address.countryId);
          }

          this.patientForm.patchValue({
            firstName: patient.firstName,
            middleName: patient.middleName,
            lastName: patient.lastName,
            age: patient.age,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.gender,
            hobbyIds: patient.hobbies.map(h => h.id),
            address: {
              streetAddress: patient.address?.streetAddress,
              city: patient.address?.city,
              countryId: patient.address?.countryId,
              stateId: patient.address?.stateId,
              zipCode: patient.address?.zipCode
            }
          });
        },
        error: () => {
          this.toastService.error('Failed to load patient record for editing.');
          this.router.navigate(['/reports']);
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.patientForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  isAddressFieldInvalid(fieldName: string): boolean {
    const control = this.patientForm.get('address.' + fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onReset() {
    this.patientForm.reset({
      gender: '',
      hobbyIds: []
    });
    this.selectedCountryId.set(null);
    this.stateOptions.set([]);
    this.isCustomState.set(false);
  }

  onSubmit() {
    const formValue = this.patientForm.value;

    if (!formValue.address.stateId && (!formValue.address.customStateName || !formValue.address.customStateName.trim())) {
      this.toastService.warning('Please select or enter a state.', 'Validation Error');
      return;
    }

    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      this.toastService.warning('Please correct all validation errors highlighted in red.', 'Validation Error');
      return;
    }

    this.isSubmitting.set(true);

    // Extract numeric hobby IDs (excluding custom string IDs)
    const rawHobbyIds: any[] = formValue.hobbyIds || [];
    const numericHobbyIds = rawHobbyIds
      .filter(id => typeof id === 'number' || (typeof id === 'string' && !id.startsWith('custom_')))
      .map(Number);

    const requestPayload: PatientRequest = {
      firstName: formValue.firstName,
      middleName: formValue.middleName,
      lastName: formValue.lastName,
      age: Number(formValue.age),
      dateOfBirth: formValue.dateOfBirth,
      gender: formValue.gender,
      hobbyIds: numericHobbyIds,
      customHobbies: this.customHobbiesList(),
      address: {
        streetAddress: formValue.address.streetAddress,
        city: formValue.address.city,
        countryId: Number(formValue.address.countryId),
        stateId: formValue.address.stateId ? Number(formValue.address.stateId) : null,
        customStateName: formValue.address.customStateName ? formValue.address.customStateName.trim() : undefined,
        zipCode: formValue.address.zipCode
      }
    };

    if (this.isEditMode() && this.editPatientId()) {
      this.patientService.updatePatient(this.editPatientId()!, requestPayload).subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.toastService.success(`Patient record updated successfully (${res.patientSequenceNumber})`);
          this.router.navigate(['/reports']);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          const msg = err.error?.message || 'Failed to update patient record.';
          this.toastService.error(msg);
        }
      });
    } else {
      this.patientService.createPatient(requestPayload).subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.toastService.success(`Patient registered successfully with Sequence ID: ${res.patientSequenceNumber}`, 'Transaction Saved');
          this.router.navigate(['/reports']);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          const msg = err.error?.message || 'Failed to register patient transaction.';
          this.toastService.error(msg);
        }
      });
    }
  }
}

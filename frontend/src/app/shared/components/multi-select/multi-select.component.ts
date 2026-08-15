import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  HostListener,
  forwardRef,
  signal,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SelectOption } from '../searchable-select/searchable-select.component';

@Component({
  selector: 'app-multi-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiSelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="multi-select-wrapper" [class.is-open]="isOpen()" [class.is-disabled]="disabled">
      <!-- Input Trigger / Tags Container -->
      <div 
        class="multi-select-trigger" 
        [class.is-invalid]="isInvalid"
        (click)="toggleDropdown()"
      >
        <div class="tags-container">
          <span 
            *ngFor="let item of selectedItems()" 
            class="tag-pill"
            (click)="$event.stopPropagation()"
          >
            <span class="tag-label">{{ item.label }}</span>
            <button 
              *ngIf="!disabled" 
              type="button" 
              class="tag-remove" 
              (click)="removeItem(item.id, $event)"
              title="Remove"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" class="icon-xs">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </span>

          <span *ngIf="selectedItems().length === 0" class="placeholder-text">
            {{ placeholder }}
          </span>
        </div>

        <div class="trigger-actions">
          <button 
            *ngIf="selectedItems().length > 0 && !disabled" 
            type="button" 
            class="btn-clear-all" 
            (click)="clearAll($event)"
            title="Clear all"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" class="icon-sm">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
          <svg viewBox="0 0 20 20" fill="currentColor" class="dropdown-arrow-svg">
            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </div>
      </div>

      <!-- Dropdown Panel -->
      <div *ngIf="isOpen()" class="dropdown-panel">
        <!-- Search & Actions Header -->
        <div class="panel-header" (click)="$event.stopPropagation()">
          <input
            type="text"
            class="search-input"
            [placeholder]="searchPlaceholder"
            [(ngModel)]="searchQuery"
          />
          <div class="quick-actions">
            <button type="button" class="action-link" (click)="selectAll()">Select All</button>
            <span class="action-divider">|</span>
            <button type="button" class="action-link" (click)="clearAll($event)">Clear</button>
          </div>
        </div>

        <!-- Options Checkbox List -->
        <div class="options-list">
          <label 
            *ngFor="let opt of filteredOptions()" 
            class="option-row"
            [class.is-checked]="isOptionSelected(opt.id)"
          >
            <input
              type="checkbox"
              class="custom-checkbox"
              [checked]="isOptionSelected(opt.id)"
              (change)="toggleOption(opt.id)"
            />
            <span class="option-title">{{ opt.label }}</span>
          </label>

          <div *ngIf="filteredOptions().length === 0" class="no-options">
            No matching hobbies found
          </div>
        </div>

        <!-- Add Custom Hobby Section -->
        <div class="add-custom-section" (click)="$event.stopPropagation()">
          <input
            type="text"
            class="custom-hobby-input"
            placeholder="Hobby not listed? Type here..."
            [(ngModel)]="newHobbyName"
            (keyup.enter)="addCustomHobby()"
          />
          <button 
            type="button" 
            class="btn-add-custom" 
            [disabled]="!newHobbyName.trim()"
            (click)="addCustomHobby()"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .multi-select-wrapper {
      position: relative;
      width: 100%;
    }
    .multi-select-trigger {
      width: 100%;
      min-height: 42px;
      padding: 0.375rem 0.625rem;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .multi-select-trigger:hover:not(.is-disabled) {
      border-color: #cbd5e1;
    }
    .multi-select-wrapper.is-open .multi-select-trigger {
      border-color: #007c9f;
      box-shadow: 0 0 0 3px rgba(0, 124, 159, 0.15);
    }
    .multi-select-trigger.is-invalid {
      border-color: #ae172b;
      background-color: #fffbfa;
    }
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      flex: 1;
      align-items: center;
    }
    .placeholder-text {
      color: #94a3b8;
      font-size: 0.875rem;
      padding: 0.25rem 0.25rem;
    }
    .tag-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      background: #e6f5f9;
      color: #007c9f;
      border: 1px solid #b3e5f2;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .tag-label {
      line-height: 1;
    }
    .tag-remove {
      background: transparent;
      border: none;
      color: #007c9f;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .tag-remove:hover {
      color: #ae172b;
    }
    .icon-xs {
      width: 12px;
      height: 12px;
    }
    .icon-sm {
      width: 14px;
      height: 14px;
    }
    .trigger-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #94a3b8;
    }
    .btn-clear-all {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-clear-all:hover {
      color: #ae172b;
    }
    .dropdown-arrow-svg {
      width: 16px;
      height: 16px;
      transition: transform 0.2s ease;
    }
    .multi-select-wrapper.is-open .dropdown-arrow-svg {
      transform: rotate(180deg);
      color: #007c9f;
    }
    .dropdown-panel {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      width: 100%;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05);
      z-index: 1050;
      max-height: 320px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: fadeIn 0.15s ease-out;
    }
    .panel-header {
      padding: 0.625rem;
      border-bottom: 1px solid #f1f5f9;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }
    .search-input {
      width: 100%;
      padding: 0.375rem 0.625rem;
      font-size: 0.8125rem;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      outline: none;
    }
    .search-input:focus {
      border-color: #007c9f;
    }
    .quick-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      justify-content: flex-end;
    }
    .action-link {
      background: transparent;
      border: none;
      color: #007c9f;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.75rem;
    }
    .action-link:hover {
      text-decoration: underline;
    }
    .action-divider {
      color: #cbd5e1;
    }
    .options-list {
      overflow-y: auto;
      max-height: 180px;
      padding: 0.25rem 0;
    }
    .option-row {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.5rem 0.875rem;
      cursor: pointer;
      transition: background 0.15s ease;
      font-size: 0.875rem;
      color: #1e293b;
    }
    .option-row:hover {
      background: #f0f9fb;
    }
    .option-row.is-checked {
      background: #f8fafc;
      font-weight: 600;
      color: #002f73;
    }
    .custom-checkbox {
      accent-color: #007c9f;
      width: 16px;
      height: 16px;
      cursor: pointer;
    }
    .no-options {
      padding: 0.75rem;
      text-align: center;
      font-size: 0.8125rem;
      color: #94a3b8;
    }
    .add-custom-section {
      padding: 0.5rem 0.625rem;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      display: flex;
      gap: 0.5rem;
    }
    .custom-hobby-input {
      flex: 1;
      padding: 0.375rem 0.625rem;
      font-size: 0.8125rem;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      outline: none;
    }
    .custom-hobby-input:focus {
      border-color: #007c9f;
    }
    .btn-add-custom {
      background: #007c9f;
      color: #ffffff;
      border: none;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.375rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-add-custom:hover:not(:disabled) {
      background: #006380;
    }
    .btn-add-custom:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .is-disabled {
      opacity: 0.6;
      pointer-events: none;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class MultiSelectComponent implements ControlValueAccessor {
  private _options = signal<SelectOption[]>([]);
  @Input() set options(val: SelectOption[]) {
    this._options.set(val || []);
  }
  get options(): SelectOption[] {
    return this._options();
  }

  @Input() placeholder: string = 'Select hobbies...';
  @Input() searchPlaceholder: string = 'Search hobbies...';
  @Input() disabled: boolean = false;
  @Input() isInvalid: boolean = false;
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() customHobbiesChange = new EventEmitter<string[]>();

  isOpen = signal<boolean>(false);
  searchQuery: string = '';
  newHobbyName: string = '';
  selectedIds = signal<any[]>([]);
  customHobbyNames = signal<string[]>([]);

  private onChange: (value: any[]) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  selectedItems = computed(() => {
    const ids = this.selectedIds().map(String);
    return this._options().filter(o => ids.includes(String(o.id)));
  });

  filteredOptions = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    const opts = this._options();
    if (!query) return opts;
    return opts.filter(o => o.label.toLowerCase().includes(query));
  });

  toggleDropdown() {
    if (this.disabled) return;
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.searchQuery = '';
      this.newHobbyName = '';
    } else {
      this.onTouched();
    }
  }

  isOptionSelected(id: any): boolean {
    const current = this.selectedIds().map(String);
    return current.includes(String(id));
  }

  toggleOption(id: any) {
    const strId = String(id);
    let current = this.selectedIds().map(String);
    if (this.isOptionSelected(id)) {
      current = current.filter(item => item !== strId);
    } else {
      current.push(strId);
    }
    this.updateValues(current);
  }

  addCustomHobby() {
    const name = this.newHobbyName.trim();
    if (!name) return;

    // Check if already exists in options
    const existing = this._options().find(o => o.label.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!this.isOptionSelected(existing.id)) {
        this.toggleOption(existing.id);
      }
    } else {
      // Create new option
      const newId = 'custom_' + name;
      const newOpt: SelectOption = { id: newId, label: name };
      this._options.update(opts => [...opts, newOpt]);
      this.customHobbyNames.update(hobbies => [...hobbies, name]);
      this.customHobbiesChange.emit(this.customHobbyNames());
      this.toggleOption(newId);
    }
    this.newHobbyName = '';
  }

  removeItem(id: any, event: MouseEvent) {
    event.stopPropagation();
    const strId = String(id);
    const updated = this.selectedIds().map(String).filter(item => item !== strId);
    this.updateValues(updated);
  }

  selectAll() {
    const allIds = this._options().map(o => String(o.id));
    this.updateValues(allIds);
  }

  clearAll(event: MouseEvent) {
    event.stopPropagation();
    this.updateValues([]);
  }

  private updateValues(ids: any[]) {
    this.selectedIds.set(ids);
    this.onChange(ids);
    this.selectionChange.emit(ids);
    this.onTouched();
  }

  writeValue(value: any): void {
    if (Array.isArray(value)) {
      this.selectedIds.set(value.map(String));
    } else {
      this.selectedIds.set([]);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}

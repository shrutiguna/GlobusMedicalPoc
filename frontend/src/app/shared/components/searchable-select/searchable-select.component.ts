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

export interface SelectOption {
  id: number | string;
  label: string;
  subLabel?: string;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="searchable-select-wrapper" [class.is-open]="isOpen()" [class.is-disabled]="disabled">
      <!-- Trigger Bar -->
      <div 
        class="select-trigger" 
        [class.is-invalid]="isInvalid"
        [class.placeholder-active]="!selectedOption()"
        (click)="toggleDropdown()"
      >
        <span class="trigger-label">
          {{ selectedOption() ? selectedOption()?.label : placeholder }}
        </span>
        <div class="trigger-actions">
          <button 
            *ngIf="selectedOption() && !disabled && allowClear" 
            type="button" 
            class="btn-clear" 
            (click)="clearSelection($event)"
            title="Clear"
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

      <!-- Dropdown Menu -->
      <div *ngIf="isOpen()" class="dropdown-menu">
        <!-- Search Input -->
        <div class="search-box">
          <input
            type="text"
            class="search-input"
            [placeholder]="searchPlaceholder"
            [(ngModel)]="searchQuery"
            (click)="$event.stopPropagation()"
            #searchInput
          />
        </div>

        <!-- Options List -->
        <div class="options-list">
          <div 
            *ngFor="let opt of filteredOptions()" 
            class="option-item"
            [class.is-selected]="String(opt.id) === String(selectedValue())"
            (click)="selectOption(opt)"
          >
            <span class="option-label">{{ opt.label }}</span>
            <span *ngIf="opt.subLabel" class="option-sub">{{ opt.subLabel }}</span>
          </div>

          <div *ngIf="filteredOptions().length === 0" class="no-options">
            No matching options found
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .searchable-select-wrapper {
      position: relative;
      width: 100%;
    }
    .select-trigger {
      width: 100%;
      min-height: 42px;
      padding: 0.5rem 0.875rem;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s ease;
    }
    .select-trigger:hover:not(.is-disabled) {
      border-color: #cbd5e1;
    }
    .searchable-select-wrapper.is-open .select-trigger {
      border-color: #007c9f;
      box-shadow: 0 0 0 3px rgba(0, 124, 159, 0.15);
    }
    .select-trigger.is-invalid {
      border-color: #ae172b;
      background-color: #fffbfa;
    }
    .select-trigger.placeholder-active .trigger-label {
      color: #94a3b8;
    }
    .trigger-label {
      color: #1e293b;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }
    .trigger-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #94a3b8;
    }
    .btn-clear {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-clear:hover {
      color: #ae172b;
    }
    .icon-sm {
      width: 14px;
      height: 14px;
    }
    .dropdown-arrow-svg {
      width: 16px;
      height: 16px;
      transition: transform 0.2s ease;
    }
    .searchable-select-wrapper.is-open .dropdown-arrow-svg {
      transform: rotate(180deg);
      color: #007c9f;
    }
    .dropdown-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      width: 100%;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05);
      z-index: 1050;
      max-height: 260px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: fadeIn 0.15s ease-out;
    }
    .search-box {
      padding: 0.5rem;
      border-bottom: 1px solid #f1f5f9;
      background: #f8fafc;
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
    .options-list {
      overflow-y: auto;
      max-height: 200px;
    }
    .option-item {
      padding: 0.625rem 0.875rem;
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .option-item:hover {
      background: #f0f9fb;
      color: #007c9f;
    }
    .option-item.is-selected {
      background: #e6f5f9;
      color: #007c9f;
      font-weight: 600;
    }
    .option-sub {
      font-size: 0.75rem;
      color: #94a3b8;
    }
    .no-options {
      padding: 1rem;
      text-align: center;
      font-size: 0.8125rem;
      color: #94a3b8;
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
export class SearchableSelectComponent implements ControlValueAccessor {
  private _options = signal<SelectOption[]>([]);
  @Input() set options(val: SelectOption[]) {
    this._options.set(val || []);
  }
  get options(): SelectOption[] {
    return this._options();
  }

  @Input() placeholder: string = 'Select an option...';
  @Input() searchPlaceholder: string = 'Search...';
  @Input() disabled: boolean = false;
  @Input() isInvalid: boolean = false;
  @Input() allowClear: boolean = true;
  @Output() selectionChange = new EventEmitter<any>();

  isOpen = signal<boolean>(false);
  searchQuery: string = '';
  selectedValue = signal<any>(null);
  String = String;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  selectedOption = computed(() => {
    const val = this.selectedValue();
    if (val === null || val === undefined || val === '') return null;
    return this._options().find(o => String(o.id) === String(val)) || null;
  });

  filteredOptions = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    const opts = this._options();
    if (!query) return opts;
    return opts.filter(o =>
      o.label.toLowerCase().includes(query) ||
      (o.subLabel && o.subLabel.toLowerCase().includes(query))
    );
  });

  toggleDropdown() {
    if (this.disabled) return;
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.searchQuery = '';
    } else {
      this.onTouched();
    }
  }

  selectOption(opt: SelectOption) {
    this.selectedValue.set(opt.id);
    this.onChange(opt.id);
    this.selectionChange.emit(opt.id);
    this.isOpen.set(false);
    this.onTouched();
  }

  clearSelection(event: MouseEvent) {
    event.stopPropagation();
    this.selectedValue.set(null);
    this.onChange(null);
    this.selectionChange.emit(null);
    this.onTouched();
  }

  writeValue(value: any): void {
    this.selectedValue.set(value !== undefined ? value : null);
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

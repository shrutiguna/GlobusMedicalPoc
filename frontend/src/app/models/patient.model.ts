import { Country, State, Hobby } from './lookup.model';

export interface AddressDto {
  id?: number;
  streetAddress: string;
  city: string;
  stateId?: number | null;
  customStateName?: string;
  stateName?: string;
  stateCode?: string;
  countryId: number;
  countryName?: string;
  countryCode?: string;
  zipCode: string;
}

export interface PatientRequest {
  firstName: string;
  middleName?: string;
  lastName: string;
  age: number;
  dateOfBirth: string; // YYYY-MM-DD
  gender: string;
  address: AddressDto;
  hobbyIds: number[];
  customHobbies?: string[];
}

export interface PatientResponse {
  id: number;
  patientSequenceNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  address: AddressDto;
  hobbies: Hobby[];
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface PatientSummary {
  id: number;
  patientSequenceNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  streetAddress: string;
  city: string;
  stateName: string;
  countryName: string;
  hobbiesSummary?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ReportStatistics {
  totalPatients: number;
  maleCount: number;
  femaleCount: number;
  otherCount: number;
  uniqueStatesCount: number;
  uniqueCountriesCount: number;
  averageAge: number;
  topStates: Record<string, number>;
}

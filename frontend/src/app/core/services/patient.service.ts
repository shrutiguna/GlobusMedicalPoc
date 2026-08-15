import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  PatientRequest,
  PatientResponse,
  PatientSummary,
  PaginatedResponse,
  ReportStatistics
} from '../../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private http = inject(HttpClient);
  private readonly patientUrl = 'http://localhost:8080/api/patients';
  private readonly reportUrl = 'http://localhost:8080/api/reports';

  createPatient(patient: PatientRequest): Observable<PatientResponse> {
    return this.http.post<PatientResponse>(this.patientUrl, patient);
  }

  getPatients(
    search?: string,
    stateId?: number,
    countryId?: number,
    gender?: string,
    page: number = 0,
    size: number = 10,
    sort: string = 'id,desc'
  ): Observable<PaginatedResponse<PatientSummary>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort);

    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (stateId) {
      params = params.set('stateId', stateId.toString());
    }
    if (countryId) {
      params = params.set('countryId', countryId.toString());
    }
    if (gender && gender !== 'ALL') {
      params = params.set('gender', gender);
    }

    return this.http.get<PaginatedResponse<PatientSummary>>(this.patientUrl, { params });
  }

  getPatientById(id: number): Observable<PatientResponse> {
    return this.http.get<PatientResponse>(`${this.patientUrl}/${id}`);
  }

  updatePatient(id: number, patient: PatientRequest): Observable<PatientResponse> {
    return this.http.put<PatientResponse>(`${this.patientUrl}/${id}`, patient);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.patientUrl}/${id}`);
  }

  getStatistics(): Observable<ReportStatistics> {
    return this.http.get<ReportStatistics>(`${this.reportUrl}/statistics`);
  }

  downloadCsvReport(): Observable<Blob> {
    return this.http.get(`${this.reportUrl}/export/csv`, {
      responseType: 'blob'
    });
  }
}

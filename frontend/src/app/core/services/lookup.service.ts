import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { Country, State, Hobby } from '../../models/lookup.model';

@Injectable({
  providedIn: 'root'
})
export class LookupService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/lookups';

  private countries$?: Observable<Country[]>;
  private hobbies$?: Observable<Hobby[]>;

  getCountries(): Observable<Country[]> {
    if (!this.countries$) {
      this.countries$ = this.http.get<Country[]>(`${this.baseUrl}/countries`).pipe(
        shareReplay(1)
      );
    }
    return this.countries$;
  }

  getStatesByCountry(countryId?: number): Observable<State[]> {
    const url = countryId 
      ? `${this.baseUrl}/states?countryId=${countryId}` 
      : `${this.baseUrl}/states`;
    return this.http.get<State[]>(url);
  }

  getHobbies(): Observable<Hobby[]> {
    if (!this.hobbies$) {
      this.hobbies$ = this.http.get<Hobby[]>(`${this.baseUrl}/hobbies`).pipe(
        shareReplay(1)
      );
    }
    return this.hobbies$;
  }
}

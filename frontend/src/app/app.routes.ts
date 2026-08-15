import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { PatientFormComponent } from './pages/patient-form/patient-form.component';
import { PatientReportComponent } from './pages/patient-report/patient-report.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'reports', component: PatientReportComponent, canActivate: [authGuard] },
  { path: 'patients/new', component: PatientFormComponent, canActivate: [authGuard] },
  { path: 'patients/:id/edit', component: PatientFormComponent, canActivate: [authGuard] },
  { path: 'patients', redirectTo: 'reports', pathMatch: 'full' },
  { path: '', redirectTo: 'reports', pathMatch: 'full' },
  { path: '**', redirectTo: 'reports' }
];

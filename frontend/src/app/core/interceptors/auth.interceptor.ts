import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const router = inject(Router);

  const token = authService.getToken();

  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Only redirect if not already on the login page
        if (!router.url.includes('/login')) {
          authService.logout();
          toastService.warning('Your session has expired or authentication is required. Please log in again.', 'Session Expired');
        }
      } else if (error.status === 403) {
        toastService.error('You do not have permission to execute this operation. (Required Role: ROLE_ADMIN)', 'Access Denied');
      }
      return throwError(() => error);
    })
  );
};

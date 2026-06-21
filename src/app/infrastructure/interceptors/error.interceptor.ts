import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 400 || error.status === 404) {
        // Según el contrato, la API retorna { "error": "Mensaje exacto..." }
        const errorMessage = error.error?.error || 'Ha ocurrido un error en la solicitud.';
        const title = error.status === 400 ? 'Error' : 'No encontrado';
        toastr.error(errorMessage, title);
      } else if (error.status >= 500) {
        toastr.error('Error interno del servidor. Intenta más tarde.', `Error ${error.status}`);
      }
      
      return throwError(() => error);
    })
  );
};

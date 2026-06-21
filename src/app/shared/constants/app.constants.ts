import { environment } from '../../../environments/environment';

export const AppConstants = {
  API: {
    API_BASE_URL: environment.apiUrl,
    ENDPOINTS: {
      EVENTS: {
        BASE: '/Events',
        OCCUPANCY_REPORT: (id: number) => `/Events/${id}/occupancy-report`
      },
      BOOKINGS: {
        BASE: '/Bookings',
        CONFIRM: (id: number) => `/Bookings/${id}/confirm`,
        CANCEL: (id: number) => `/Bookings/${id}/cancel`
      },
      VENUES: {
        BASE: '/venues'
      }
    }
  },
  MESSAGES: {
    ERROR_DEFAULT: 'Ha ocurrido un error inesperado.',
    SUCCESS_DEFAULT: 'Operación realizada con éxito.',
    VALIDATION_REQUIRED: 'Este campo es requerido.'
  },
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    DEFAULT_PAGE_INDEX: 1
  }
};

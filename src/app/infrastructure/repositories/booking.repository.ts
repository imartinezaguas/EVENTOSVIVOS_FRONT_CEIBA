import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpRepositoryBase } from '../base/http-repository.base';
import { BookingDto, CreateBookingDto } from '../../core/domain/models/booking.model';
import { IBookingRepository } from '../../core/domain/interfaces/booking.repository';
import { PagedResult } from '../../core/domain/models/pagination.model';
import { HttpService } from '../services/http.service';
import { AppConstants } from '../../shared/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class BookingRepository extends HttpRepositoryBase<BookingDto> implements IBookingRepository {
  private bookingsByPage: {
    page: number;
    bookings: BookingDto[];
  } = {
      page: 1,
      bookings: [],
    };
  
  constructor(protected override httpService: HttpService) {
    super(httpService, AppConstants.API.ENDPOINTS.BOOKINGS.BASE);
  }

  getBookings(buyerEmailSearch?: string, reset: boolean = false): Observable<BookingDto[]> {
    if (reset) {
      this.bookingsByPage = { page: 1, bookings: [] };
    }

    const params: any = {
      pageNumber: this.bookingsByPage.page,
      pageSize: AppConstants.PAGINATION.DEFAULT_PAGE_SIZE
    };

    if (buyerEmailSearch) {
      params.buyerEmailSearch = buyerEmailSearch;
    }

    return this.httpService.request<PagedResult<BookingDto>>('GET', this.endpoint, { params }).pipe(
      map((response: PagedResult<BookingDto>) => {
        this.bookingsByPage = {
          page: this.bookingsByPage.page + AppConstants.PAGINATION.DEFAULT_PAGE_INDEX,
          bookings: [...this.bookingsByPage.bookings, ...response.items],
        };
        return this.bookingsByPage.bookings;
      })
    );
  }

  createBooking(booking: CreateBookingDto): Observable<BookingDto> {
    return this.httpService.request<BookingDto>('POST', this.endpoint, { body: booking });
  }

  confirmBooking(id: number): Observable<void> {
    return this.httpService.request<void>('POST', AppConstants.API.ENDPOINTS.BOOKINGS.CONFIRM(id));
  }

  cancelBooking(id: number): Observable<void> {
    return this.httpService.request<void>('POST', AppConstants.API.ENDPOINTS.BOOKINGS.CANCEL(id));
  }
}

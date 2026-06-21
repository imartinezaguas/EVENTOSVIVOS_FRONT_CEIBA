import { Observable } from 'rxjs';
import { BookingDto, CreateBookingDto } from '../models/booking.model';

export interface IBookingRepository {
  getBookings(buyerEmailSearch?: string, reset?: boolean): Observable<BookingDto[]>;
  createBooking(booking: CreateBookingDto): Observable<BookingDto>;
  confirmBooking(id: number): Observable<void>;
  cancelBooking(id: number): Observable<void>;
}

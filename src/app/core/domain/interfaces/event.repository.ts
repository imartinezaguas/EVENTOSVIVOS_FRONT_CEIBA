import { Observable } from 'rxjs';
import { PagedResult } from '../models/pagination.model';
import { EventDto, CreateEventDto, OccupancyReportDto } from '../models/event.model';

export interface EventFilters {
  type?: string;
  startDate?: string;
  endDate?: string;
  venueId?: string;
  status?: string;
  titleSearch?: string;
}

export interface IEventRepository {
  getEvents(filters?: EventFilters, resetPagination?: boolean): Observable<EventDto[]>;
  
  createEvent(event: CreateEventDto): Observable<EventDto>;
  getOccupancyReport(eventId: number): Observable<OccupancyReportDto>;
}

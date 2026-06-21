import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpRepositoryBase } from '../base/http-repository.base';
import { EventDto, CreateEventDto, OccupancyReportDto } from '../../core/domain/models/event.model';
import { IEventRepository, EventFilters } from '../../core/domain/interfaces/event.repository';
import { PagedResult } from '../../core/domain/models/pagination.model';
import { HttpService } from '../services/http.service';
import { AppConstants } from '../../shared/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class EventRepository extends HttpRepositoryBase<EventDto> implements IEventRepository {
  private eventsByPage: {
    page: number;
    events: EventDto[];
  } = {
      page: 1,
      events: [],
    };

  constructor(protected override httpService: HttpService) {
    super(httpService, AppConstants.API.ENDPOINTS.EVENTS.BASE);
  }

  getEvents(filters?: EventFilters, resetPagination: boolean = false): Observable<EventDto[]> {
    if (resetPagination) {
      this.eventsByPage = { page: 1, events: [] };
    }

    const params: any = {
      pageNumber: this.eventsByPage.page,
      pageSize: AppConstants.PAGINATION.DEFAULT_PAGE_SIZE
    };

    if (filters) {
      if (filters.type) params.type = filters.type;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.venueId) params.venueId = filters.venueId;
      if (filters.status) params.status = filters.status;
      if (filters.titleSearch) params.titleSearch = filters.titleSearch;
    }

    return this.httpService.request<PagedResult<EventDto>>('GET', this.endpoint, {
      params
    }).pipe(
      map((response: PagedResult<EventDto>) => {
        this.eventsByPage = {
          page: this.eventsByPage.page + AppConstants.PAGINATION.DEFAULT_PAGE_INDEX,
          events: [...this.eventsByPage.events, ...response.items],
        };

        return this.eventsByPage.events;
      })
    );
  }

  createEvent(event: CreateEventDto): Observable<EventDto> {
    return this.httpService.request<EventDto>('POST', this.endpoint, { body: event });
  }

  getOccupancyReport(eventId: number): Observable<OccupancyReportDto> {
    return this.httpService.request<OccupancyReportDto>('GET', AppConstants.API.ENDPOINTS.EVENTS.OCCUPANCY_REPORT(eventId));
  }
}

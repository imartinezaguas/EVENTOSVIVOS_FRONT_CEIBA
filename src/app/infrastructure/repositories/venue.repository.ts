import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpRepositoryBase } from '../base/http-repository.base';
import { VenueDto } from '../../core/domain/models/venue.model';
import { IVenueRepository } from '../../core/domain/interfaces/venue.repository';
import { PagedResult } from '../../core/domain/models/pagination.model';
import { HttpService } from '../services/http.service';
import { AppConstants } from '../../shared/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class VenueRepository extends HttpRepositoryBase<VenueDto> implements IVenueRepository {

  private venuesByPage: {
    page: number;
    venues: VenueDto[];
  } = {
      page: 1,
      venues: [],
    };

  constructor(protected override httpService: HttpService) {
    super(httpService, AppConstants.API.ENDPOINTS.VENUES.BASE);
  }

  public getVenues(): Observable<VenueDto[]> {
    return this.httpService.request<PagedResult<VenueDto>>('GET', this.endpoint, {
      params: {
        pageNumber: this.venuesByPage.page,
        pageSize: AppConstants.PAGINATION.DEFAULT_PAGE_SIZE
      }
    }).pipe(
      map((response: PagedResult<VenueDto>) => {
        this.venuesByPage = {
          page: this.venuesByPage.page + AppConstants.PAGINATION.DEFAULT_PAGE_INDEX,
          venues: [...this.venuesByPage.venues, ...response.items],
        };

        return this.venuesByPage.venues;
      })
    );
  }
}

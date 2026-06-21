import { Observable } from 'rxjs';
import { IRepository } from './irepository.interface';
import { VenueDto } from '../models/venue.model';
import { PagedResult } from '../models/pagination.model';

export interface IVenueRepository extends IRepository<VenueDto> {
  getVenues(): Observable<VenueDto[]>;
}

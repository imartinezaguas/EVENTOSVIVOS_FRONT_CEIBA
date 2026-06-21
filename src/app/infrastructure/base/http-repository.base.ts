import { Observable } from 'rxjs';
import { IRepository } from '../../core/domain/interfaces/irepository.interface';
import { HttpService } from '../services/http.service';

export abstract class HttpRepositoryBase<T> implements IRepository<T> {
  protected constructor(
    protected httpService: HttpService,
    protected readonly endpoint: string
  ) {}

  getAll(): Observable<T[]> {
    return this.httpService.request<T[]>('GET', this.endpoint);
  }

  getById(id: string | number): Observable<T | undefined> {
    return this.httpService.request<T>('GET', `${this.endpoint}/${id}`);
  }

  create(entity: T): Observable<T> {
    return this.httpService.request<T>('POST', this.endpoint, { body: entity });
  }

  update(id: string | number, entity: T): Observable<T> {
    return this.httpService.request<T>('PUT', `${this.endpoint}/${id}`, { body: entity });
  }

  delete(id: string | number): Observable<boolean> {
    return this.httpService.request<boolean>('DELETE', `${this.endpoint}/${id}`);
  }
}

import { Observable } from 'rxjs';

export interface IRepository<T> {
  getAll(): Observable<T[]>;
  getById(id: string | number): Observable<T | undefined>;
  create(entity: T): Observable<T>;
  update(id: string | number, entity: T): Observable<T>;
  delete(id: string | number): Observable<boolean>;
}

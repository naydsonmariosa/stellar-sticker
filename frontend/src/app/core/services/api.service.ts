import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');

  constructor(private readonly http: HttpClient) {}

  get<T>(path: string): Observable<T> {
    return this.http.get<T>(this.buildUrl(path));
  }

  post<TResponse, TPayload extends object>(path: string, payload: TPayload): Observable<TResponse> {
    return this.http.post<TResponse>(this.buildUrl(path), payload);
  }

  patch<TResponse, TPayload extends object>(path: string, payload: TPayload): Observable<TResponse> {
    return this.http.patch<TResponse>(this.buildUrl(path), payload);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(path));
  }

  private buildUrl(path: string): string {
    const normalizedPath = path.replace(/^\//, '');
    return `${this.baseUrl}/${normalizedPath}`;
  }
}

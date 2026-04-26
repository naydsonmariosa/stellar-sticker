import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { CreateUserPayload, User } from '../models/user.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  constructor(private readonly api: ApiService) {}

  createUser(payload: CreateUserPayload): Observable<User> {
    return this.api.post<User, CreateUserPayload>(API_PATHS.users.root, payload);
  }

  getUsers(): Observable<User[]> {
    return this.api.get<User[]>(API_PATHS.users.root);
  }
}

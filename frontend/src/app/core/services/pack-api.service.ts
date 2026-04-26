import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { OpenPackResponse, Pack, UserPack } from '../models/pack.model';
import { ApiService } from './api.service';

interface OpenPackPayload {
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class PackApiService {
  constructor(private readonly api: ApiService) {}

  listPacks(): Observable<Pack[]> {
    return this.api.get<Pack[]>(API_PATHS.packs.root);
  }

  listUserPacks(userId: string): Observable<UserPack[]> {
    return this.api.get<UserPack[]>(API_PATHS.packs.byUser(userId));
  }

  openPack(userId: string, packId?: string): Observable<OpenPackResponse> {
    const resolvedPackId = packId ?? 'demo';
    return this.api.post<OpenPackResponse, OpenPackPayload>(API_PATHS.packs.open(resolvedPackId), { userId });
  }

  openUserPack(userId: string, userPackId: string): Observable<OpenPackResponse> {
    return this.api.post<OpenPackResponse, OpenPackPayload>(API_PATHS.packs.openOwned(userPackId), { userId });
  }
}

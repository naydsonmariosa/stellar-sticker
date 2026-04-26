import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { Player } from '../models/player.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PlayerApiService {
  constructor(private readonly api: ApiService) {}

  listPlayers(): Observable<Player[]> {
    return this.api.get<Player[]>(API_PATHS.players.root);
  }
}

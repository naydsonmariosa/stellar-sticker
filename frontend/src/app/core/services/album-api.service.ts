import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { Album } from '../models/album.model';
import { ApiService } from './api.service';

interface AddStickerPayload {
  stickerId: string;
}

interface CreateAlbumPayload {
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class AlbumApiService {
  constructor(private readonly api: ApiService) {}

  getAlbum(userId: string): Observable<Album> {
    return this.api.get<Album>(API_PATHS.album.byUser(userId)).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return this.createAlbum(userId);
        }

        return throwError(() => error);
      }),
    );
  }

  addStickerToAlbum(userId: string, stickerId: string): Observable<Album> {
    return this.getAlbum(userId).pipe(
      switchMap((album) =>
        this.api.post<Album, AddStickerPayload>(API_PATHS.album.addSticker(album.id), { stickerId }),
      ),
    );
  }

  private createAlbum(userId: string): Observable<Album> {
    return this.api.post<Album, CreateAlbumPayload>(API_PATHS.album.root, { userId });
  }
}

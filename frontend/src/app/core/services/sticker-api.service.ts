import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { Sticker } from '../models/sticker.model';
import { ApiService } from './api.service';

export interface PreparedExternalMint {
  transactionXdr: string;
  networkPassphrase: string;
  assetCode: string;
  publicKey: string;
}

interface CompleteExternalMintPayload {
  signedTrustlineXdr: string;
}

@Injectable({ providedIn: 'root' })
export class StickerApiService {
  constructor(private readonly api: ApiService) {}

  listByOwner(userId: string): Observable<Sticker[]> {
    return this.api.get<Sticker[]>(API_PATHS.stickers.byOwner(userId));
  }

  mint(stickerId: string): Observable<Sticker> {
    return this.api.post<Sticker, Record<string, never>>(API_PATHS.stickers.mint(stickerId), {});
  }

  prepareExternalMint(stickerId: string): Observable<PreparedExternalMint> {
    return this.api.post<PreparedExternalMint, Record<string, never>>(API_PATHS.stickers.prepareExternalMint(stickerId), {});
  }

  completeExternalMint(stickerId: string, signedTrustlineXdr: string): Observable<Sticker> {
    return this.api.post<Sticker, CompleteExternalMintPayload>(API_PATHS.stickers.completeExternalMint(stickerId), {
      signedTrustlineXdr,
    });
  }

  cancelMint(stickerId: string): Observable<void> {
    return this.api.post<void, Record<string, never>>(API_PATHS.stickers.cancelMint(stickerId), {});
  }
}

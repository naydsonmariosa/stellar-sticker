import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_PATHS } from '../config/api-paths';
import { ConnectExternalWalletPayload, Wallet } from '../models/wallet.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class WalletApiService {
  constructor(private readonly api: ApiService) {}

  findByUserId(userId: string): Observable<Wallet> {
    return this.api.get<Wallet>(API_PATHS.wallets.byUser(userId));
  }

  connectExternalWallet(payload: ConnectExternalWalletPayload): Observable<Wallet> {
    return this.api.post<Wallet, ConnectExternalWalletPayload>(API_PATHS.wallets.connectExternal, payload);
  }
}

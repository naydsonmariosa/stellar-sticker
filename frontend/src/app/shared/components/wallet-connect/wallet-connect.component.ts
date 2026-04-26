import { Component, Input, OnChanges, SimpleChanges, computed, inject, signal } from '@angular/core';
import { finalize, from, switchMap } from 'rxjs';
import { CurrentUser } from '../../../core/models/user.model';
import { Wallet } from '../../../core/models/wallet.model';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { FreighterWalletService } from '../../../core/services/freighter-wallet.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';

@Component({
  selector: 'app-wallet-connect',
  standalone: true,
  templateUrl: './wallet-connect.component.html',
  styleUrl: './wallet-connect.component.css',
})
export class WalletConnectComponent implements OnChanges {
  private readonly freighterWallet = inject(FreighterWalletService);
  private readonly walletApi = inject(WalletApiService);
  private readonly currentUserService = inject(CurrentUserService);

  @Input({ required: true }) user!: CurrentUser;
  @Input() compact = false;

  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly wallet = signal<Wallet | null>(null);
  readonly isFreighterConnected = computed(() => this.wallet()?.provider === 'freighter');
  readonly walletLabel = computed(() => {
    const wallet = this.wallet();

    if (!wallet) {
      return 'Carteira';
    }

    if (wallet.walletType === 'CUSTODIAL') {
      return 'Carteira do app';
    }

    if (wallet.provider === 'freighter') {
      return 'Freighter conectado';
    }

    return 'Carteira externa';
  });
  isConnecting = false;
  isLoadingWallet = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['user'] && this.user?.id) {
      this.loadWallet();
    }
  }

  connectFreighter(): void {
    if (!this.user || this.isConnecting) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isConnecting = true;

    from(this.freighterWallet.connect())
      .pipe(
        switchMap((connection) =>
          this.walletApi.connectExternalWallet({
            userId: this.user.id,
            publicKey: connection.publicKey,
            provider: 'freighter',
            contractAddress: null,
          }),
        ),
        finalize(() => (this.isConnecting = false)),
      )
      .subscribe({
        next: (wallet) => {
          this.wallet.set(wallet);
          this.currentUserService.updateWalletPublicKey(wallet.publicKey);
          this.successMessage.set('Freighter conectado.');
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.getErrorMessage(error));
        },
      });
  }

  private loadWallet(): void {
    this.isLoadingWallet = true;
    this.walletApi
      .findByUserId(this.user.id)
      .pipe(finalize(() => (this.isLoadingWallet = false)))
      .subscribe({
        next: (wallet) => {
          this.wallet.set(wallet);
        },
        error: () => {
          this.wallet.set(null);
        },
      });
  }

  shortPublicKey(publicKey: string): string {
    if (publicKey.length <= 14) {
      return publicKey;
    }

    return `${publicKey.slice(0, 7)}...${publicKey.slice(-5)}`;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    return 'Não foi possível conectar a carteira agora.';
  }
}

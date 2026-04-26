import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import { Album } from '../../core/models/album.model';
import { Player } from '../../core/models/player.model';
import { Sticker } from '../../core/models/sticker.model';
import { Wallet } from '../../core/models/wallet.model';
import { CurrentUserService } from '../../core/services/current-user.service';
import { AlbumApiService } from '../../core/services/album-api.service';
import { FreighterWalletService } from '../../core/services/freighter-wallet.service';
import { PlayerApiService } from '../../core/services/player-api.service';
import { StickerApiService } from '../../core/services/sticker-api.service';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StickerCardComponent } from '../../shared/components/sticker-card/sticker-card.component';
import { StickerDetailComponent } from '../../shared/components/sticker-detail/sticker-detail.component';

type StickerFilter = 'ALL' | 'NFT' | 'COMMON';

interface StickerGroup {
  player: Player | null;
  stickers: Sticker[];
  hasMinted: boolean;
}

@Component({
  selector: 'app-sticker-inventory-page',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, StickerCardComponent, StickerDetailComponent],
  templateUrl: './sticker-inventory-page.component.html',
  styleUrl: './sticker-inventory-page.component.css',
})
export class StickerInventoryPageComponent implements OnInit {
  private readonly currentUserService = inject(CurrentUserService);
  private readonly stickerApi = inject(StickerApiService);
  private readonly playerApi = inject(PlayerApiService);
  private readonly albumApi = inject(AlbumApiService);
  private readonly walletApi = inject(WalletApiService);
  private readonly freighterWallet = inject(FreighterWalletService);

  readonly currentUser = this.currentUserService.currentUser;
  readonly stickers = signal<Sticker[]>([]);
  readonly players = signal<Player[]>([]);
  readonly album = signal<Album | null>(null);
  readonly wallet = signal<Wallet | null>(null);
  readonly selectedFilter = signal<StickerFilter>('ALL');
  readonly selectedStickerId = signal<string | null>(null);
  readonly selectedSticker = computed(() => this.stickers().find((sticker) => sticker.id === this.selectedStickerId()) ?? null);
  readonly nftCount = computed(() => this.stickers().filter((sticker) => sticker.isMinted).length);
  readonly commonCount = computed(() => this.stickers().filter((sticker) => !sticker.isMinted).length);
  readonly filteredStickers = computed(() => {
    const filter = this.selectedFilter();
    const stickers = this.stickers();

    if (filter === 'NFT') {
      return stickers.filter((sticker) => sticker.isMinted);
    }

    if (filter === 'COMMON') {
      return stickers.filter((sticker) => !sticker.isMinted);
    }

    return stickers;
  });

  isLoading = false;
  savingStickerId = '';
  mintingStickerId = '';
  mintedSuccessStickerId = '';
  errorMessage = '';
  modalErrorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadInventory();
  }

  groups(): StickerGroup[] {
    const players = this.players();
    const grouped = new Map<string, Sticker[]>();

    for (const sticker of this.filteredStickers()) {
      grouped.set(sticker.playerId, [...(grouped.get(sticker.playerId) ?? []), sticker]);
    }

    return Array.from(grouped.entries()).map(([playerId, stickers]) => ({
      player: players.find((player) => player.id === playerId) ?? null,
      stickers,
      hasMinted: stickers.some((sticker) => sticker.isMinted),
    }));
  }

  setFilter(filter: StickerFilter): void {
    this.selectedFilter.set(filter);
  }

  playerFor(sticker: Sticker): Player | null {
    return this.players().find((player) => player.id === sticker.playerId) ?? null;
  }

  openSticker(sticker: Sticker): void {
    this.modalErrorMessage = '';
    this.selectedStickerId.set(sticker.id);
  }

  closeSticker(): void {
    this.modalErrorMessage = '';
    this.selectedStickerId.set(null);
  }

  isInAlbum(playerId: string): boolean {
    return this.album()?.stickers.some((albumSticker) => albumSticker.playerId === playerId) ?? false;
  }

  addToAlbum(sticker: Sticker): void {
    const user = this.currentUser();
    if (!user || this.savingStickerId) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.savingStickerId = sticker.id;

    this.albumApi
      .addStickerToAlbum(user.id, sticker.id)
      .pipe(finalize(() => (this.savingStickerId = '')))
      .subscribe({
        next: (album) => {
          this.album.set(album);
          this.stickers.update((stickers) =>
            stickers.map((currentSticker) =>
              currentSticker.id === sticker.id ? { ...currentSticker, isInAlbum: true } : currentSticker,
            ),
          );
          this.successMessage = 'Figurinha colada no álbum.';
        },
        error: () => {
          this.errorMessage = 'Não foi possível colar essa figurinha. Talvez ela já esteja no álbum.';
        },
      });
  }

  mintSticker(sticker: Sticker): void {
    if (sticker.isMinted || sticker.isInAlbum || this.mintingStickerId) {
      return;
    }

    this.errorMessage = '';
    this.modalErrorMessage = '';
    this.successMessage = '';
    this.mintingStickerId = sticker.id;

    const wallet = this.wallet();
    if (wallet?.walletType === 'CUSTODIAL') {
      this.mintCustodialSticker(sticker);
      return;
    }

    this.mintExternalSticker(sticker);
  }

  private loadInventory(): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }

    this.isLoading = true;
    forkJoin({
      stickers: this.stickerApi.listByOwner(user.id),
      players: this.playerApi.listPlayers(),
      album: this.albumApi.getAlbum(user.id),
      wallet: this.walletApi.findByUserId(user.id),
    }).subscribe({
      next: ({ stickers, players, album, wallet }) => {
        this.stickers.set(stickers);
        this.players.set(players);
        this.album.set(album);
        this.wallet.set(wallet);
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Não foi possível carregar suas figurinhas. Confira se o backend está disponível.';
        this.isLoading = false;
      },
    });
  }

  private mintCustodialSticker(sticker: Sticker): void {
    this.stickerApi
      .mint(sticker.id)
      .pipe(finalize(() => (this.mintingStickerId = '')))
      .subscribe({
        next: (mintedSticker) => this.handleMintSuccess(mintedSticker),
        error: () => this.handleMintError(),
      });
  }

  private mintExternalSticker(sticker: Sticker): void {
    this.stickerApi.prepareExternalMint(sticker.id).subscribe({
      next: async (preparedMint) => {
        try {
          const signedTrustlineXdr = await this.freighterWallet.signTransaction(
            preparedMint.transactionXdr,
            preparedMint.networkPassphrase,
            preparedMint.publicKey,
          );

          this.stickerApi
            .completeExternalMint(sticker.id, signedTrustlineXdr)
            .pipe(finalize(() => (this.mintingStickerId = '')))
            .subscribe({
              next: (mintedSticker) => this.handleMintSuccess(mintedSticker),
              error: () => this.handleMintError(),
            });
        } catch {
          this.stickerApi.cancelMint(sticker.id).subscribe();
          this.mintingStickerId = '';
          this.handleMintError();
        }
      },
      error: () => {
        this.mintingStickerId = '';
        this.handleMintError();
      },
    });
  }

  private handleMintSuccess(mintedSticker: Sticker): void {
    this.stickers.update((stickers) =>
      stickers.map((currentSticker) => (currentSticker.id === mintedSticker.id ? mintedSticker : currentSticker)),
    );
    this.mintedSuccessStickerId = mintedSticker.id;
    this.successMessage = 'Figurinha registrada na blockchain.';
    window.setTimeout(() => {
      if (this.mintedSuccessStickerId === mintedSticker.id) {
        this.mintedSuccessStickerId = '';
      }
    }, 1300);
  }

  private handleMintError(): void {
    const message = 'Não foi possível registrar agora, tente novamente.';
    this.errorMessage = message;
    this.modalErrorMessage = message;
  }
}

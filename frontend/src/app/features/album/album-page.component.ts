import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Album } from '../../core/models/album.model';
import { Player } from '../../core/models/player.model';
import { Sticker } from '../../core/models/sticker.model';
import { CurrentUserService } from '../../core/services/current-user.service';
import { AlbumApiService } from '../../core/services/album-api.service';
import { PlayerApiService } from '../../core/services/player-api.service';
import { StickerApiService } from '../../core/services/sticker-api.service';
import { EmptyAlbumSlotComponent } from '../../shared/components/empty-album-slot/empty-album-slot.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-album-page',
  standalone: true,
  imports: [RouterLink, EmptyAlbumSlotComponent, PageHeaderComponent],
  templateUrl: './album-page.component.html',
  styleUrl: './album-page.component.css',
})
export class AlbumPageComponent implements OnInit {
  private readonly currentUserService = inject(CurrentUserService);
  private readonly playerApi = inject(PlayerApiService);
  private readonly albumApi = inject(AlbumApiService);
  private readonly stickerApi = inject(StickerApiService);

  readonly currentUser = this.currentUserService.currentUser;
  readonly players = signal<Player[]>([]);
  readonly album = signal<Album | null>(null);
  readonly stickers = signal<Sticker[]>([]);
  readonly collectedPlayerIds = computed(() => new Set(this.album()?.stickers.map((sticker) => sticker.playerId) ?? []));
  readonly collectedCount = computed(() => this.collectedPlayerIds().size);
  readonly totalCount = computed(() => this.players().length);
  readonly progressPercent = computed(() => {
    const total = this.totalCount();
    return total === 0 ? 0 : Math.round((this.collectedCount() / total) * 100);
  });

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }

    this.isLoading = true;
    forkJoin({
      players: this.playerApi.listPlayers(),
      album: this.albumApi.getAlbum(user.id),
      stickers: this.stickerApi.listByOwner(user.id),
    }).subscribe({
      next: ({ players, album, stickers }) => {
        this.players.set(players);
        this.album.set(album);
        this.stickers.set(stickers);
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Não foi possível carregar o álbum. Confira se o backend está disponível.';
        this.isLoading = false;
      },
    });
  }

  isCollected(playerId: string): boolean {
    return this.collectedPlayerIds().has(playerId);
  }

  stickerForPlayer(playerId: string): Sticker | null {
    const albumSticker = this.album()?.stickers.find((sticker) => sticker.playerId === playerId);
    if (!albumSticker) {
      return null;
    }

    return this.stickers().find((sticker) => sticker.id === albumSticker.stickerId) ?? null;
  }

  isNftCollected(playerId: string): boolean {
    return this.stickerForPlayer(playerId)?.isMinted ?? false;
  }
}

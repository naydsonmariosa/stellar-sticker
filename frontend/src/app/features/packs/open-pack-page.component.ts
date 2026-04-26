import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { interval, take } from 'rxjs';
import { Player } from '../../core/models/player.model';
import { UserPack } from '../../core/models/pack.model';
import { Rarity } from '../../core/models/rarity.model';
import { Sticker } from '../../core/models/sticker.model';
import { CurrentUserService } from '../../core/services/current-user.service';
import { PackApiService } from '../../core/services/pack-api.service';
import { PlayerApiService } from '../../core/services/player-api.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StickerCardComponent } from '../../shared/components/sticker-card/sticker-card.component';

@Component({
  selector: 'app-open-pack-page',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, StickerCardComponent],
  templateUrl: './open-pack-page.component.html',
  styleUrl: './open-pack-page.component.css',
})
export class OpenPackPageComponent implements OnInit {
  private readonly currentUserService = inject(CurrentUserService);
  private readonly packApi = inject(PackApiService);
  private readonly playerApi = inject(PlayerApiService);

  readonly currentUser = this.currentUserService.currentUser;
  readonly userPacks = signal<UserPack[]>([]);
  readonly players = signal<Player[]>([]);
  readonly revealedStickers = signal<Sticker[]>([]);
  readonly selectedUserPack = computed(() => this.userPacks().find((userPack) => userPack.status === 'UNOPENED') ?? null);

  isLoading = false;
  isOpening = false;
  hasOpened = false;
  errorMessage = '';

  ngOnInit(): void {
    if (!this.currentUser()) {
      return;
    }

    this.isLoading = true;
    this.packApi.listUserPacks(this.currentUser()!.id).subscribe({
      next: (userPacks) => {
        this.userPacks.set(userPacks);
        this.loadPlayers();
      },
      error: () => {
        this.errorMessage = 'Não foi possível encontrar seus pacotes. Confira se o backend está rodando e se há pacotes fechados para este usuário.';
        this.isLoading = false;
      },
    });
  }

  openPack(): void {
    const user = this.currentUser();
    const userPack = this.selectedUserPack();
    if (!user || !userPack || this.isOpening) {
      return;
    }

    this.errorMessage = '';
    this.hasOpened = false;
    this.revealedStickers.set([]);
    this.isOpening = true;

    this.packApi.openUserPack(user.id, userPack.id).subscribe({
      next: (response) => {
        interval(420)
          .pipe(take(response.stickers.length))
          .subscribe({
            next: (index) => this.revealedStickers.update((stickers) => [...stickers, response.stickers[index]]),
            complete: () => {
              this.userPacks.update((userPacks) =>
                userPacks.map((currentUserPack) =>
                  currentUserPack.id === response.userPack.id ? response.userPack : currentUserPack,
                ),
              );
              this.isOpening = false;
              this.hasOpened = true;
            },
          });
      },
      error: () => {
        this.errorMessage = 'Não foi possível abrir o pacote agora. Confira se ele ainda está fechado e se existem jogadores cadastrados.';
        this.isOpening = false;
      },
    });
  }

  playerFor(sticker: Sticker): Player | null {
    return this.players().find((player) => player.id === sticker.playerId) ?? null;
  }

  isHighlight(sticker: Sticker): boolean {
    const rarity = this.playerFor(sticker)?.rarity;
    return rarity === Rarity.RARE || rarity === Rarity.EPIC;
  }

  private loadPlayers(): void {
    this.playerApi.listPlayers().subscribe({
      next: (players) => {
        this.players.set(players);
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Pacotes carregados, mas não foi possível buscar os jogadores.';
        this.isLoading = false;
      },
    });
  }
}

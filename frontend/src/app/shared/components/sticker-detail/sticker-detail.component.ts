import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '../../../core/models/player.model';
import { Sticker } from '../../../core/models/sticker.model';
import { RarityLabelPipe } from '../../pipes/rarity-label.pipe';
import { StatusLabelPipe } from '../../pipes/status-label.pipe';

@Component({
  selector: 'app-sticker-detail',
  standalone: true,
  imports: [RarityLabelPipe, StatusLabelPipe],
  templateUrl: './sticker-detail.component.html',
  styleUrl: './sticker-detail.component.css',
})
export class StickerDetailComponent {
  @Input({ required: true }) sticker!: Sticker;
  @Input() player: Player | null = null;
  @Input() ownerPublicKey = '';
  @Input() isMinting = false;
  @Input() errorMessage = '';
  @Output() closed = new EventEmitter<void>();
  @Output() mintRequested = new EventEmitter<Sticker>();

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=85';

  get statusLabel(): string {
    return this.sticker.isMinted ? 'NFT registrado' : 'Comum';
  }

  get canMint(): boolean {
    return !this.sticker.isMinted && !this.sticker.isInAlbum;
  }

  get shortTokenId(): string {
    const tokenId = this.sticker.tokenId;
    if (!tokenId || tokenId.length <= 14) {
      return tokenId ?? '';
    }

    return `${tokenId.slice(0, 7)}...${tokenId.slice(-5)}`;
  }

  get explorerUrl(): string {
    return `https://stellar.expert/explorer/testnet/account/${this.ownerPublicKey}`;
  }

  mint(): void {
    if (this.canMint && !this.isMinting) {
      this.mintRequested.emit(this.sticker);
    }
  }
}

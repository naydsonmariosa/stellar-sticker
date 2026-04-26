import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '../../../core/models/player.model';
import { Rarity } from '../../../core/models/rarity.model';
import { Sticker } from '../../../core/models/sticker.model';
import { RarityLabelPipe } from '../../pipes/rarity-label.pipe';
import { StatusLabelPipe } from '../../pipes/status-label.pipe';

@Component({
  selector: 'app-sticker-card',
  standalone: true,
  imports: [RarityLabelPipe, StatusLabelPipe],
  templateUrl: './sticker-card.component.html',
  styleUrl: './sticker-card.component.css',
})
export class StickerCardComponent {
  @Input({ required: true }) sticker!: Sticker;
  @Input() player: Player | null = null;
  @Input() showActions = false;
  @Input() highlightMintSuccess = false;
  @Input() selectable = false;
  @Output() cardSelected = new EventEmitter<Sticker>();

  readonly fallbackImage =
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80';

  get rarity(): Rarity | string {
    return this.player?.rarity ?? Rarity.COMMON;
  }

  select(): void {
    if (this.selectable) {
      this.cardSelected.emit(this.sticker);
    }
  }
}

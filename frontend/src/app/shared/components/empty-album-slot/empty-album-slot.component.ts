import { Component, Input } from '@angular/core';
import { Player } from '../../../core/models/player.model';
import { RarityLabelPipe } from '../../pipes/rarity-label.pipe';

@Component({
  selector: 'app-empty-album-slot',
  standalone: true,
  imports: [RarityLabelPipe],
  templateUrl: './empty-album-slot.component.html',
  styleUrl: './empty-album-slot.component.css',
})
export class EmptyAlbumSlotComponent {
  @Input({ required: true }) player!: Player;
}

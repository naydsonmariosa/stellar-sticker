import { Pipe, PipeTransform } from '@angular/core';
import { StickerStatus } from '../../core/models/sticker-status.model';

@Pipe({
  name: 'statusLabel',
  standalone: true,
})
export class StatusLabelPipe implements PipeTransform {
  transform(value: StickerStatus | string | null | undefined): string {
    switch (value) {
      case StickerStatus.OWNED:
        return 'Na coleção';
      case StickerStatus.LISTED:
        return 'Reservada';
      case StickerStatus.TRADED:
        return 'Trocada';
      case StickerStatus.LOCKED:
        return 'Colada';
      default:
        return 'Indefinido';
    }
  }
}

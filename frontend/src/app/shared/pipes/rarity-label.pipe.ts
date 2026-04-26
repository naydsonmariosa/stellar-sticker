import { Pipe, PipeTransform } from '@angular/core';
import { Rarity } from '../../core/models/rarity.model';

@Pipe({
  name: 'rarityLabel',
  standalone: true,
})
export class RarityLabelPipe implements PipeTransform {
  transform(value: Rarity | string | null | undefined): string {
    switch (value) {
      case Rarity.COMMON:
        return 'Comum';
      case Rarity.RARE:
        return 'Rara';
      case Rarity.EPIC:
        return 'Épica';
      default:
        return 'Desconhecida';
    }
  }
}

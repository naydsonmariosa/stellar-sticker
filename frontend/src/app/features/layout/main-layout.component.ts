import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CurrentUserService } from '../../core/services/current-user.service';
import { WalletConnectComponent } from '../../shared/components/wallet-connect/wallet-connect.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, WalletConnectComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  private readonly currentUserService = inject(CurrentUserService);
  readonly currentUser = this.currentUserService.currentUser;
  readonly firstName = computed(() => this.currentUser()?.name.split(' ')[0] ?? '');

  logout(): void {
    this.currentUserService.clearCurrentUser();
    void this.router.navigateByUrl('/create-user');
  }
}

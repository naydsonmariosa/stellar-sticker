import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CurrentUserService } from '../../core/services/current-user.service';
import { UserApiService } from '../../core/services/user-api.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { WalletConnectComponent } from '../../shared/components/wallet-connect/wallet-connect.component';

@Component({
  selector: 'app-create-user-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, WalletConnectComponent],
  templateUrl: './create-user-page.component.html',
  styleUrl: './create-user-page.component.css',
})
export class CreateUserPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly userApi = inject(UserApiService);
  private readonly currentUserService = inject(CurrentUserService);
  readonly currentUser = this.currentUserService.currentUser;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
  });

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  submit(): void {
    this.form.markAllAsTouched();
    this.successMessage = '';
    this.errorMessage = '';

    if (this.form.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.userApi
      .createUser(this.form.getRawValue())
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (user) => {
          this.currentUserService.setCurrentUser(user);
          this.successMessage = 'Usuário demo criado. Redirecionando para o álbum...';
          void this.router.navigateByUrl('/album');
        },
        error: () => {
          this.errorMessage = 'Não foi possível criar o usuário agora. Confira se o backend está rodando.';
        },
      });
  }
}

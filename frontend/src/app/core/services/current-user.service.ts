import { Injectable, signal } from '@angular/core';
import { CurrentUser, User } from '../models/user.model';

const STORAGE_KEY = 'nu-sticker-current-user';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly currentUserSignal = signal<CurrentUser | null>(this.readFromStorage());
  readonly currentUser = this.currentUserSignal.asReadonly();

  setCurrentUser(user: User | CurrentUser): void {
    const currentUser: CurrentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      walletPublicKey: user.walletPublicKey,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
    this.currentUserSignal.set(currentUser);
  }

  clearCurrentUser(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUserSignal.set(null);
  }

  updateWalletPublicKey(walletPublicKey: string): void {
    const currentUser = this.currentUserSignal();
    if (!currentUser) {
      return;
    }

    this.setCurrentUser({ ...currentUser, walletPublicKey });
  }

  private readFromStorage(): CurrentUser | null {
    const rawUser = localStorage.getItem(STORAGE_KEY);
    if (!rawUser) {
      return null;
    }

    try {
      const parsedUser = JSON.parse(rawUser) as Partial<CurrentUser>;
      if (
        typeof parsedUser.id === 'string' &&
        typeof parsedUser.name === 'string' &&
        typeof parsedUser.email === 'string' &&
        typeof parsedUser.walletPublicKey === 'string'
      ) {
        return {
          id: parsedUser.id,
          name: parsedUser.name,
          email: parsedUser.email,
          walletPublicKey: parsedUser.walletPublicKey,
        };
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    return null;
  }
}

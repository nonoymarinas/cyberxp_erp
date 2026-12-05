import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { AuthenticationState } from '../state/authentication.state';
import { AuthenticationService } from './authentication.service';

@Injectable()
export class LogoutAction {
  private readonly state = inject(AuthenticationState);
  private readonly authentication = inject(AuthenticationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoggingOut = signal(false);
  readonly logoutError = signal<string | null>(null);

  logout(onFinished: () => void): void {
    const sessionGuid = this.state.sessionGuid();
    if (!sessionGuid || this.isLoggingOut()) return;

    this.logoutError.set(null);
    this.isLoggingOut.set(true);
    this.authentication.logout().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isLoggingOut.set(false)),
    ).subscribe({
      next: onFinished,
      error: (error: unknown) => {
        if (this.state.sessionGuid() !== sessionGuid) return;

        if (error instanceof HttpErrorResponse) {
          if (error.status === 401) {
            this.authentication.clearAuthentication();
            onFinished();
            return;
          }

          if (error.status === 0) {
            this.logoutError.set('Unable to connect to the authentication server. Please try again.');
            return;
          }

          if (error.status === 403) {
            this.logoutError.set('The logout request was denied.');
            return;
          }
        }

        this.logoutError.set('Unable to complete logout. Please try again.');
      },
    });
  }
}

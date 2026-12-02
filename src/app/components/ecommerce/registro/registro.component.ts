import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  imports: [ReactiveFormsModule, RouterLink, HlmInput, HlmButton, HlmCardImports],
  selector: 'app-registro',
  host: { class: 'block w-full max-w-md' },
  styles: ``,
  templateUrl: './registro.component.html',
})
export class RegistroComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
  });

  protected submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: (session) => {
        this.loading.set(false);
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        const isSafeRedirect =
          redirect?.startsWith('/') === true &&
          !redirect.startsWith('//');

        if (session.user.role !== 'ADMIN' && redirect?.startsWith('/dashboard') === true) {
          void this.router.navigateByUrl('/');
          return;
        }

        void this.router.navigateByUrl(
          isSafeRedirect ? redirect : session.user.role === 'ADMIN' ? '/dashboard/inicio' : '/',
        );
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(
          err.status === 409
            ? 'El correo electrónico ya está registrado.'
            : 'No se pudo crear la cuenta. Verifica los datos e inténtalo de nuevo.',
        );
      },
    });
  }
}

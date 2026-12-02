import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

@Component({
  imports: [ReactiveFormsModule, RouterLink, HlmInput, HlmButton, HlmCardImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-login',
  host: { class: 'block w-full max-w-md' },
  styles: ``,
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected submit(): void {
    if (this.form.invalid || this.loading()){
      this.form.markAllAsTouched();
      return
    };

    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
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
          err.status === 401
            ? 'Correo o contraseña incorrectos.'
            : 'No se pudo iniciar sesión. Verifica que el backend esté corriendo.',
        );
      },
    });
  }
}

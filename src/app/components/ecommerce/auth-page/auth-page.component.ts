import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { LoginComponent } from '../login/login.component';
import { RegistroComponent } from '../registro/registro.component';

@Component({
  selector: 'app-auth-page',
  imports: [NgOptimizedImage, LoginComponent, RegistroComponent],
  templateUrl: './auth-page.component.html',
})
export class AuthPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly activePath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.route.snapshot.firstChild?.routeConfig?.path),
      filter((path): path is 'login' | 'registro' => path === 'login' || path === 'registro'),
    ),
    {
      initialValue:
        this.route.snapshot.firstChild?.routeConfig?.path === 'registro' ? 'registro' : 'login',
    },
  );

  protected readonly isRegister = computed(() => this.activePath() === 'registro');

  protected readonly loginPanelClasses = computed(() => {
    const base =
      'w-full lg:w-7/12 lg:absolute lg:inset-y-0 lg:right-0 lg:overflow-y-auto transition-all duration-700 ease-in-out motion-reduce:transition-none';
    if (this.isRegister()) {
      return `${base} max-lg:absolute max-lg:inset-x-0 max-lg:top-0 max-lg:-translate-x-full lg:-translate-x-1/4 opacity-0 pointer-events-none z-0`;
    }
    return `${base} relative translate-x-0 opacity-100 pointer-events-auto z-10`;
  });

  protected readonly registerPanelClasses = computed(() => {
    const base =
      'w-full lg:w-7/12 lg:absolute lg:inset-y-0 lg:left-0 lg:overflow-y-auto transition-all duration-700 ease-in-out motion-reduce:transition-none';
    if (this.isRegister()) {
      return `${base} relative translate-x-0 opacity-100 pointer-events-auto z-10`;
    }
    return `${base} max-lg:absolute max-lg:inset-x-0 max-lg:top-0 max-lg:translate-x-full lg:translate-x-1/4 opacity-0 pointer-events-none z-0`;
  });

  protected readonly visualPanelClasses = computed(() => {
    const base =
      'hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-5/12 lg:z-20 overflow-hidden bg-stone-900 transition-transform duration-700 ease-in-out motion-reduce:transition-none';
    return this.isRegister() ? `${base} lg:translate-x-[140%]` : `${base} lg:translate-x-0`;
  });
}

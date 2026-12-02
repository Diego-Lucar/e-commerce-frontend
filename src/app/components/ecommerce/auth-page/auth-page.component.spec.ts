import { Component } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { AuthPageComponent } from './auth-page.component';

@Component({
  template: '<router-outlet />',
  imports: [RouterOutlet],
})
class TestHostComponent {}

describe('AuthPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        provideHttpClient(),
        provideRouter([
          {
            path: '',
            component: AuthPageComponent,
            children: [
              { path: 'login', children: [] },
              { path: 'registro', children: [] },
            ],
          },
        ]),
      ],
    }).compileComponents();
  });

  it('starts in Login mode with visual panel on the left and Login form on the right', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/login');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const visualPanel = root.querySelector('aside');
    const loginSection = root.querySelector('section[aria-label="Iniciar sesión"]');
    const registerSection = root.querySelector('section[aria-label="Crear cuenta"]');

    expect(visualPanel?.className).toContain('lg:translate-x-0');
    expect(loginSection?.getAttribute('aria-hidden')).toBe('false');
    expect(registerSection?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('app-login')).toBeTruthy();
    expect(root.querySelector('app-registro')).toBeTruthy();
  });

  it('slides smoothly between Login and Registro without recreating AuthPageComponent and preserves query params', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/login?redirect=%2Fperfil');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const authElement = root.querySelector('app-auth-page');

    const registerLink = root.querySelector('app-login a[href*="/registro"]') as HTMLAnchorElement;
    expect(registerLink).toBeTruthy();
    registerLink.click();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/registro?redirect=%2Fperfil');
    expect(root.querySelector('app-auth-page')).toBe(authElement);

    const visualPanel = root.querySelector('aside');
    const loginSection = root.querySelector('section[aria-label="Iniciar sesión"]');
    const registerSection = root.querySelector('section[aria-label="Crear cuenta"]');

    expect(visualPanel?.className).toContain('lg:translate-x-[140%]');
    expect(registerSection?.getAttribute('aria-hidden')).toBe('false');
    expect(loginSection?.getAttribute('aria-hidden')).toBe('true');

    const loginLink = root.querySelector('app-registro a[href*="/login"]') as HTMLAnchorElement;
    expect(loginLink).toBeTruthy();
    loginLink.click();

    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/login?redirect=%2Fperfil');
    expect(root.querySelector('app-auth-page')).toBe(authElement);
    expect(visualPanel?.className).toContain('lg:translate-x-0');
    expect(loginSection?.getAttribute('aria-hidden')).toBe('false');
    expect(registerSection?.getAttribute('aria-hidden')).toBe('true');
  });

  it('starts directly in Register mode when navigating to /registro', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/registro');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const visualPanel = root.querySelector('aside');
    const loginSection = root.querySelector('section[aria-label="Iniciar sesión"]');
    const registerSection = root.querySelector('section[aria-label="Crear cuenta"]');

    expect(visualPanel?.className).toContain('lg:translate-x-[140%]');
    expect(registerSection?.getAttribute('aria-hidden')).toBe('false');
    expect(loginSection?.getAttribute('aria-hidden')).toBe('true');
  });
});

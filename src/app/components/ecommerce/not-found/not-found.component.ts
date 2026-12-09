import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  RESPONSE_INIT,
  viewChild,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, HlmButtonImports],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  private readonly title = inject(Title);
  private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>('heading');

  protected readonly year = new Date().getFullYear();

  constructor() {
    // Responde con un 404 real cuando la página se renderiza en el servidor.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) {
      response.status = 404;
      response.statusText = 'Not Found';
    }

    this.title.setTitle('Página no encontrada — IMILLA');

    // Al ser una navegación SPA, movemos el foco al título para lectores de pantalla.
    afterNextRender(() => {
      this.heading()?.nativeElement.focus({ preventScroll: true });
    });
  }
}

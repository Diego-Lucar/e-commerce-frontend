import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronUp } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { CatalogService } from '../../../core/services/catalog.service';

@Component({
  selector: 'app-store-footer',
  imports: [RouterLink, NgIcon, HlmButtonImports, HlmSeparatorImports],
  providers: [provideIcons({ lucideChevronUp })],
  templateUrl: './store-footer.component.html',
})
export class StoreFooterComponent {
  private readonly catalog = inject(CatalogService);
  protected readonly categories = this.catalog.categories;
  protected readonly year = new Date().getFullYear();

  protected scrollToTop(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

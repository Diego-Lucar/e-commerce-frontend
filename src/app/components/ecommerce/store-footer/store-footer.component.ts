import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';

@Component({
  selector: 'app-store-footer',
  imports: [RouterLink],
  templateUrl: './store-footer.component.html',
})
export class StoreFooterComponent {
  private readonly catalog = inject(CatalogService);
  protected readonly categories = this.catalog.categories;
  protected readonly year = new Date().getFullYear();
}

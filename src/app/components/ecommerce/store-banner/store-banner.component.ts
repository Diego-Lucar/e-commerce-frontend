import { Component, DestroyRef, inject, signal } from '@angular/core';
import { BannerService } from '../../../core/services/banner.service';

@Component({
  selector: 'app-store-banner',
  templateUrl: './store-banner.component.html',
})
export class StoreBannerComponent {
  private readonly bannerService = inject(BannerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly banners = this.bannerService.banners;
  protected readonly loading = this.bannerService.loading;
  protected readonly loadError = this.bannerService.loadError;
  protected readonly activeIndex = signal(0);

  constructor() {
    this.bannerService.loadBanners();
    const timer = setInterval(() => this.showNext(), 5000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  protected showNext(): void {
    const total = this.banners().length;
    if (total > 1) this.activeIndex.update((index) => (index + 1) % total);
  }

  protected showPrevious(): void {
    const total = this.banners().length;
    if (total > 1) this.activeIndex.update((index) => (index - 1 + total) % total);
  }

  protected select(index: number): void {
    this.activeIndex.set(index);
  }

  protected reload(): void {
    this.bannerService.loadBanners();
  }
}

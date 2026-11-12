import { inject, Injectable } from '@angular/core';
import { BrnDialogService } from '@spartan-ng/brain/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ConfirmDialogService {
  private readonly dialog = inject(BrnDialogService);

  async confirm(data: ConfirmDialogData): Promise<boolean> {
    const ref = this.dialog.open<ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      undefined,
      data,
      {
        role: 'alertdialog',
        hasBackdrop: true,
        autoFocus: 'first-tabbable',
        restoreFocus: true,
        backdropClass: 'bg-black/400',
        panelClass: 'p-4',
      },
    );
    return (await firstValueFrom(ref.closed$)) == true;
  }
}

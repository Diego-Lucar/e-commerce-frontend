import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';

export interface ConfirmDialogData{
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

@Component({
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({lucideTriangleAlert})],
  selector: 'app-confirm-dialog',
  styles: ``,
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {
   protected readonly dialogRef = inject(BrnDialogRef<boolean>);
   protected readonly data = injectBrnDialogContext<ConfirmDialogData>();
}

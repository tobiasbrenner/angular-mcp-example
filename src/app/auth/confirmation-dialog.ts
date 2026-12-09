import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { HumanConfirmation } from './human-confirmation';

@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.html',
})
export class ConfirmationDialog {
  protected readonly confirmation = inject(HumanConfirmation);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.confirmation.pending() && !dialog.open) {
        dialog.showModal();
      } else if (!this.confirmation.pending() && dialog.open) {
        dialog.close();
      }
    });
  }

  protected answer(confirmed: boolean): void {
    this.confirmation.pending()?.resolve(confirmed);
  }
}

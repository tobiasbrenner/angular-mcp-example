import { Service, signal } from '@angular/core';

export interface ConfirmationRequest {
  title: string;
  message: string;
  resolve: (confirmed: boolean) => void;
}

/**
 * Human-in-the-loop for consequential agent actions: the tool waits until the user
 * explicitly approves or rejects the action in the UI.
 */
@Service()
export class HumanConfirmation {
  readonly pending = signal<ConfirmationRequest | null>(null);

  request(title: string, message: string, abortSignal?: AbortSignal): Promise<boolean> {
    // Only one pending request at a time; a new one rejects the previous one.
    this.pending()?.resolve(false);

    return new Promise<boolean>((resolve) => {
      const request: ConfirmationRequest = {
        title,
        message,
        resolve: (confirmed) => {
          abortSignal?.removeEventListener('abort', onAbort);
          if (this.pending() === request) {
            this.pending.set(null);
          }
          resolve(confirmed);
        },
      };
      // The agent cancelled the call or the tool was unregistered (e.g. the user signed out).
      const onAbort = () => request.resolve(false);
      abortSignal?.addEventListener('abort', onAbort, { once: true });
      this.pending.set(request);
    });
  }
}

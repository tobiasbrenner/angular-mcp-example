import { Component, inject } from '@angular/core';
import { CurrentUser } from '../auth/current-user';
import { AttendeeRegistry } from '../meetup/attendee-registry';

@Component({
  selector: 'app-attendees-page',
  templateUrl: './attendees-page.html',
})
export class AttendeesPage {
  protected readonly registry = inject(AttendeeRegistry);
  protected readonly currentUser = inject(CurrentUser);

  protected maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    return `${local.charAt(0)}•••@${domain}`;
  }
}

import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConfirmationDialog } from './auth/confirmation-dialog';
import { CurrentUser, DEMO_USERS } from './auth/current-user';
import { AgentInspector } from './inspector/agent-inspector';
import { AttendeeRegistry } from './meetup/attendee-registry';
import { PizzaCounter } from './pizza/pizza-counter';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AgentInspector, ConfirmationDialog],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Injecting the root service here creates it at startup, which registers its WebMCP tools.
  protected readonly pizza = inject(PizzaCounter);
  protected readonly attendees = inject(AttendeeRegistry);
  protected readonly currentUser = inject(CurrentUser);
  protected readonly users = DEMO_USERS;

  protected readonly navigation = [
    { path: '/', label: 'Overview', exact: true },
    { path: '/talks', label: 'Talks', exact: false },
    { path: '/dashboard', label: 'Dashboard', exact: false },
    { path: '/pizza', label: 'Pizza', exact: false },
    { path: '/rsvp', label: 'RSVP', exact: false },
    { path: '/attendees', label: 'Attendees', exact: false },
    { path: '/questions', label: 'Q&A', exact: false },
    { path: '/usage', label: 'Usage', exact: false },
  ];
}

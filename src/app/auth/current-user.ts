import { Service, computed, signal } from '@angular/core';

export type Role = 'guest' | 'attendee' | 'organizer';

export interface User {
  id: string;
  name: string;
  role: Role;
}

export const DEMO_USERS: readonly User[] = [
  { id: 'guest', name: 'Guest', role: 'guest' },
  { id: 'ada', name: 'Ada Lovelace', role: 'attendee' },
  { id: 'tobias', name: 'Tobias (organizer)', role: 'organizer' },
];

/**
 * The signed-in user of this browser session. WebMCP tools run inside the user's page, so
 * every tool call acts on behalf of this user – never on behalf of an identity the agent passes in.
 */
@Service()
export class CurrentUser {
  private readonly _user = signal<User>(DEMO_USERS[1]);

  readonly user = this._user.asReadonly();
  readonly role = computed(() => this._user().role);
  readonly isSignedIn = computed(() => this._user().role !== 'guest');
  readonly isOrganizer = computed(() => this._user().role === 'organizer');

  /** Demo stand-in for a real login. */
  switchTo(userId: string): void {
    const user = DEMO_USERS.find((u) => u.id === userId);
    if (user) {
      this._user.set(user);
    }
  }
}

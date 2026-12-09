import { Component, inject, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  required,
  validateStandardSchema,
} from '@angular/forms/signals';
import { Attendee, AttendeeRegistry } from '../meetup/attendee-registry';
import { RsvpRules } from './rsvp-rules';

const emptyRsvp = (): Attendee => ({
  firstName: '',
  lastName: '',
  email: '',
  experienceYears: 0,
  // Must not be empty: Angular infers the array item type from the first entry.
  favoriteTopics: ['Signals'],
  wantsPizza: true,
});

/**
 * Docs example: "Implicit tools in Signal Forms"
 * https://angular.dev/ai/webmcp#implicit-tools-in-signal-forms
 *
 * Requires `provideExperimentalWebMcpForms()` in the app config. The JSON schema of the
 * `registerAttendee` tool is inferred from the initial model value and the `required` rules.
 * Only render this component once at a time – tool names must be unique.
 */
@Component({
  selector: 'app-rsvp-page',
  imports: [FormField, FormRoot],
  templateUrl: './rsvp-page.html',
})
export class RsvpPage {
  private readonly registry = inject(AttendeeRegistry);

  protected readonly model = signal(emptyRsvp());
  protected readonly lastRegistered = signal<string | null>(null);

  protected readonly rsvpForm = form(
    this.model,
    (f) => {
      required(f.firstName, { message: 'First name is mandatory.' });
      required(f.lastName, { message: 'Last name is mandatory.' });
      required(f.email, { message: 'Email is mandatory.' });
      // Zod validates formats. Its errors land on the matching fields and are reported to the agent.
      validateStandardSchema(f, RsvpRules);
    },
    {
      // Implicitly registers a WebMCP tool named `registerAttendee`.
      experimentalWebMcpTool: {
        name: 'registerAttendee',
        description:
          'Registers a new attendee for the Angular Meetup. Validation errors are returned so you can fix the input and retry.',
        annotations: { consequentialHint: true },
      },
      submission: {
        action: async (rsvp) => {
          const attendee = rsvp().value();

          // Server-side style checks belong here (async validators don't block submission).
          if (this.registry.isRegistered(attendee.email)) {
            return {
              fieldTree: rsvp.email,
              kind: 'server',
              message: `${attendee.email} is already registered.`,
            };
          }

          this.registry.register(attendee);
          this.lastRegistered.set(`${attendee.firstName} ${attendee.lastName}`);
          this.model.set(emptyRsvp());
          return undefined;
        },
      },
    },
  );

  protected addTopic(): void {
    this.model.update((m) => ({ ...m, favoriteTopics: [...m.favoriteTopics, ''] }));
  }

  protected removeTopic(index: number): void {
    this.model.update((m) => ({
      ...m,
      favoriteTopics: m.favoriteTopics.filter((_, i) => i !== index),
    }));
  }
}

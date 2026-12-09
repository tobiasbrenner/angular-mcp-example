import { Service } from '@angular/core';

export interface MeetupDetails {
  name: string;
  date: string;
  venue: string;
  city: string;
}

/** Counterpart of the `Greeter` service from the Angular WebMCP docs. */
@Service()
export class MeetupHost {
  readonly details: MeetupDetails = {
    name: 'Angular Meetup',
    date: '2026-11-26',
    venue: 'Tech Hub, Room "Signals"',
    city: 'Munich',
  };

  sayHello(): string {
    const { name, date, venue, city } = this.details;
    return `Hello agent! Welcome to the ${name} on ${date} at ${venue}, ${city}. Grab a pizza and enjoy the talks.`;
  }
}

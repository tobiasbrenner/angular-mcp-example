import { TestBed } from '@angular/core/testing';
import { provideExperimentalWebMcpForms } from '@angular/forms/signals';
import { AttendeeRegistry } from '../meetup/attendee-registry';
import { FakeModelContext, flushRegistrations } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { RsvpPage } from './rsvp-page';

const grace = {
  firstName: 'Grace',
  lastName: 'Hopper',
  email: 'grace@example.com',
  experienceYears: 30,
  favoriteTopics: ['Signals', 'AI'],
  wantsPizza: true,
};

describe('RsvpPage registerAttendee tool', () => {
  let context: FakeModelContext;

  beforeEach(async () => {
    context = await setupWebMcpTest([provideExperimentalWebMcpForms()]);
    const fixture = TestBed.createComponent(RsvpPage);
    await fixture.whenStable();
    await flushRegistrations();
  });

  afterEach(() => teardownWebMcpTest());

  it('infers the JSON schema from the form model and required rules', async () => {
    const [tool] = await context.getTools();

    expect(tool.name).toBe('registerAttendee');
    expect(tool.inputSchema).toEqual({
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string' },
        experienceYears: { type: 'number' },
        favoriteTopics: { type: 'array', items: { type: 'string' } },
        wantsPizza: { type: 'boolean' },
      },
      required: ['firstName', 'lastName', 'email'],
      additionalProperties: false,
    });
  });

  it('declares the structured output of the form tool', async () => {
    const [tool] = await context.getTools();

    expect((tool as { outputSchema?: unknown }).outputSchema).toMatchObject({
      properties: { success: { type: 'boolean' }, errors: { type: 'array' } },
      required: ['success'],
    });
  });

  it('registers an attendee', async () => {
    expect(await context.callJson('registerAttendee', grace)).toEqual({ success: true });
    expect(TestBed.inject(AttendeeRegistry).isRegistered('grace@example.com')).toBe(true);
  });

  it('reports Zod validation errors back to the agent', async () => {
    const result = await context.callJson('registerAttendee', {
      ...grace,
      email: 'not-an-email',
      experienceYears: -1,
    });

    expect(result).toEqual({
      success: false,
      errors: expect.arrayContaining([
        'email: Please provide a valid email address.',
        'experienceYears: Experience cannot be negative.',
      ]),
    });
  });

  it('reports submission errors back to the agent', async () => {
    const result = await context.callJson('registerAttendee', {
      ...grace,
      email: 'ada@example.com',
    });

    expect(result).toEqual({
      success: false,
      errors: ['email: ada@example.com is already registered.'],
    });
  });
});

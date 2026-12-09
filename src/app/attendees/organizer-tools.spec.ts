import { TestBed } from '@angular/core/testing';
import { CurrentUser } from '../auth/current-user';
import { HumanConfirmation } from '../auth/human-confirmation';
import { AttendeeRegistry } from '../meetup/attendee-registry';
import { FakeModelContext, flushRegistrations } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { provideOrganizerTools } from './organizer-tools';

describe('organizer tools', () => {
  let context: FakeModelContext;
  let currentUser: CurrentUser;

  async function signInAs(userId: string): Promise<void> {
    currentUser.switchTo(userId);
    TestBed.tick();
    await flushRegistrations();
  }

  beforeEach(async () => {
    context = await setupWebMcpTest([provideOrganizerTools()]);
    currentUser = TestBed.inject(CurrentUser);
  });

  afterEach(() => teardownWebMcpTest());

  it('only registers the tools while an organizer is signed in', async () => {
    expect(await context.toolNames()).toEqual([]);

    await signInAs('tobias');
    expect(await context.toolNames()).toEqual(['listAttendeeContacts', 'removeAttendee']);

    await signInAs('guest');
    expect(await context.toolNames()).toEqual([]);
  });

  it('marks contact data as untrusted content', async () => {
    await signInAs('tobias');
    const tool = (await context.getTools()).find((t) => t.name === 'listAttendeeContacts');

    expect(tool?.annotations).toMatchObject({ readOnlyHint: true, untrustedContentHint: true });
    expect(await context.call('listAttendeeContacts')).toContain('mallory@example.com');
  });

  it('removes an attendee after the user approved it', async () => {
    await signInAs('tobias');
    const confirmation = TestBed.inject(HumanConfirmation);

    const call = context.call('removeAttendee', { email: 'mallory@example.com' });
    await flushRegistrations();
    expect(confirmation.pending()?.message).toContain('acting for Tobias (organizer)');
    confirmation.pending()?.resolve(true);

    expect(await call).toBe('mallory@example.com was removed by Tobias (organizer).');
    expect(TestBed.inject(AttendeeRegistry).isRegistered('mallory@example.com')).toBe(false);
  });

  it('does nothing when the user denies the action', async () => {
    await signInAs('tobias');
    const confirmation = TestBed.inject(HumanConfirmation);

    const call = context.call('removeAttendee', { email: 'mallory@example.com' });
    await flushRegistrations();
    confirmation.pending()?.resolve(false);

    expect(await call).toContain('The user denied the removal');
    expect(TestBed.inject(AttendeeRegistry).isRegistered('mallory@example.com')).toBe(true);
  });

  it('cancels a pending approval when the organizer signs out', async () => {
    await signInAs('tobias');
    const confirmation = TestBed.inject(HumanConfirmation);

    const call = context.call('removeAttendee', { email: 'mallory@example.com' });
    await flushRegistrations();
    await signInAs('ada');

    expect(confirmation.pending()).toBeNull();
    expect(await call).toContain('The user denied the removal');
    expect(TestBed.inject(AttendeeRegistry).isRegistered('mallory@example.com')).toBe(true);
  });
});

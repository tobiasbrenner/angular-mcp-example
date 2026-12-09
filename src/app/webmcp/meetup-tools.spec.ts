import { TestBed } from '@angular/core/testing';
import { CurrentUser } from '../auth/current-user';
import { FakeModelContext } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { provideMeetupTools } from './meetup-tools';

describe('provideMeetupTools', () => {
  let context: FakeModelContext;

  beforeEach(async () => {
    context = await setupWebMcpTest([provideMeetupTools()]);
  });

  afterEach(() => teardownWebMcpTest());

  it('registers the app-wide tools', async () => {
    expect(await context.toolNames()).toEqual(['getCurrentUser', 'greet', 'searchTalks']);
  });

  it('greets the agent using an injected service', async () => {
    expect(await context.call('greet')).toContain('Hello agent! Welcome to the Angular Meetup');
  });

  it('tells the agent on whose behalf it acts', async () => {
    TestBed.inject(CurrentUser).switchTo('tobias');

    expect(JSON.parse(await context.call('getCurrentUser'))).toEqual({
      name: 'Tobias (organizer)',
      role: 'organizer',
      signedIn: true,
    });
  });

  it('searches talks', async () => {
    const talks = JSON.parse(
      await context.call('searchTalks', { query: 'beginner', maxResults: 2 }),
    );

    expect(talks).toHaveLength(2);
    expect(talks[0]).toMatchObject({ level: 'beginner' });
  });

  it('advertises the Zod-generated input schema', async () => {
    const [tool] = (await context.getTools()).filter((t) => t.name === 'searchTalks');

    expect(tool.inputSchema).toMatchObject({ required: ['query'], additionalProperties: false });
  });

  it('rejects invalid input with a readable error', async () => {
    const result = await context.call('searchTalks', { query: '', maxResults: 100 });

    expect(result).toContain('Invalid input');
    expect(result).toContain('at query');
    expect(result).toContain('at maxResults');
  });
});

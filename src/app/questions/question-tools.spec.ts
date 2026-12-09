import { TestBed } from '@angular/core/testing';
import { CurrentUser } from '../auth/current-user';
import { FakeModelContext } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { QuestionBoard } from './question-board';
import { provideQuestionTools } from './question-tools';

const question = { talkId: 'webmcp', question: 'How do I test WebMCP tools?' };

describe('submitQuestion tool (rate limited)', () => {
  let context: FakeModelContext;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-26T19:00:00Z'));
    context = await setupWebMcpTest([provideQuestionTools()]);
  });

  afterEach(() => {
    teardownWebMcpTest();
    vi.useRealTimers();
  });

  it('submits questions as the signed-in user', async () => {
    expect(await context.call('submitQuestion', question)).toBe(
      'Question #1 submitted for "webmcp" as Ada Lovelace.',
    );
    expect(TestBed.inject(QuestionBoard).questions()[0]).toMatchObject({
      author: 'Ada Lovelace',
      via: 'agent',
    });
  });

  it('rejects guests', async () => {
    TestBed.inject(CurrentUser).switchTo('guest');

    expect(await context.call('submitQuestion', question)).toContain('Only signed-in users');
  });

  it('allows 3 calls per minute and user', async () => {
    for (let i = 0; i < 3; i++) {
      expect(await context.call('submitQuestion', question)).toContain('submitted');
    }

    vi.advanceTimersByTime(20_000);
    expect(await context.call('submitQuestion', question)).toBe(
      'Rate limit exceeded: submitQuestion allows 3 calls per 60s. Retry in 40s – do not retry automatically before that.',
    );

    // Limits are tracked per user.
    TestBed.inject(CurrentUser).switchTo('tobias');
    expect(await context.call('submitQuestion', question)).toContain('submitted');

    TestBed.inject(CurrentUser).switchTo('ada');
    vi.advanceTimersByTime(40_000);
    expect(await context.call('submitQuestion', question)).toContain('submitted');
  });
});

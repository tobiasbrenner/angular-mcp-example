import { TestBed } from '@angular/core/testing';
import { FakeModelContext, flushRegistrations } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { PizzaCounter } from '../pizza/pizza-counter';
import { provideMeetupTools } from './meetup-tools';
import { provideWebMcpUsageTracking } from './provide-webmcp-usage-tracking';
import { ToolUsageTracker } from './tool-usage-tracker';

describe('provideWebMcpUsageTracking', () => {
  let context: FakeModelContext;
  let tracker: ToolUsageTracker;

  beforeEach(async () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    context = await setupWebMcpTest([provideWebMcpUsageTracking(), provideMeetupTools()]);
    tracker = TestBed.inject(ToolUsageTracker);
  });

  afterEach(() => {
    teardownWebMcpTest();
    vi.restoreAllMocks();
  });

  it('tracks app tools without any per-tool code', async () => {
    await context.call('greet');
    await context.call('searchTalks', { query: '' });

    expect(tracker.records().map(({ tool, outcome, user }) => ({ tool, outcome, user }))).toEqual([
      { tool: 'searchTalks', outcome: 'error-result', user: 'Ada Lovelace' },
      { tool: 'greet', outcome: 'success', user: 'Ada Lovelace' },
    ]);
    expect(tracker.stats()).toEqual([
      expect.objectContaining({ tool: 'greet', calls: 1, errors: 0 }),
      expect.objectContaining({ tool: 'searchTalks', calls: 1, errors: 1 }),
    ]);
  });

  it('tracks tools declared later in services, too', async () => {
    TestBed.inject(PizzaCounter);
    await flushRegistrations();

    await context.call('orderPizza', { count: 2, topping: 'salami' });

    expect(tracker.records()[0]).toMatchObject({
      tool: 'orderPizza',
      args: { count: 2, topping: 'salami' },
    });
  });

  it('redacts sensitive arguments', async () => {
    const tool: WebMCP.ModelContextTool = { name: 'x', description: 'x', execute: () => 'ok' };
    await tracker
      .wrap(tool)
      .execute({ email: 'ada@example.com', note: 'hi' }, { signal: new AbortController().signal });

    expect(tracker.records()[0].args).toEqual({ email: '[redacted]', note: 'hi' });
  });

  it('counts structured results with success: false as errors', async () => {
    const tool: WebMCP.ModelContextTool = {
      name: 'form',
      description: 'form',
      execute: () => ({ success: false, errors: ['email: required'] }),
    };
    await tracker.wrap(tool).execute({}, { signal: new AbortController().signal });

    expect(tracker.records()[0].outcome).toBe('error-result');
  });
});

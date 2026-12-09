import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { WEBMCP_RUNTIME } from './webmcp/model-context';
import { flushRegistrations } from '../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../testing/webmcp-test-setup';

describe('App', () => {
  beforeEach(async () => {
    await setupWebMcpTest([
      provideRouter(routes),
      { provide: WEBMCP_RUNTIME, useValue: 'polyfill' },
    ]);
  });

  afterEach(() => teardownWebMcpTest());

  it('renders the shell with the agent inspector', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    await flushRegistrations();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.brand')?.textContent).toContain('Meetup Hub');
    expect(element.querySelector('app-agent-inspector')?.textContent).toContain('WebMCP: polyfill');
    // PizzaCounter is injected by the shell, so its tools show up in the inspector.
    expect(element.querySelector('.tool-list')?.textContent).toContain('orderPizza');
  });
});

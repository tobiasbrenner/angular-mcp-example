import { Component } from '@angular/core';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter, withAutoCleanupInjectors } from '@angular/router';
import { FakeModelContext, flushRegistrations } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { DashboardReports } from './dashboard-reports';
import { provideDashboardTools } from './dashboard-tools';

@Component({ template: '' })
class Empty {}

describe('dashboard route tools', () => {
  let context: FakeModelContext;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    context = await setupWebMcpTest([
      provideRouter(
        [
          { path: '', component: Empty },
          {
            path: 'dashboard',
            component: Empty,
            providers: [DashboardReports, provideDashboardTools()],
          },
        ],
        withAutoCleanupInjectors(),
      ),
    ]);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => teardownWebMcpTest());

  it('registers the tool while the route is active and unregisters it afterwards', async () => {
    expect(await context.toolNames()).toEqual([]);

    await harness.navigateByUrl('/dashboard');
    await flushRegistrations();
    expect(await context.toolNames()).toEqual(['exportDashboardReports']);

    await harness.navigateByUrl('/');
    await flushRegistrations();
    expect(await context.toolNames()).toEqual([]);
  });

  it('exports the report using the route-scoped service', async () => {
    await harness.navigateByUrl('/dashboard');
    await flushRegistrations();

    const result = await context.call('exportDashboardReports');

    expect(result).toContain('Dashboard export successfully triggered');
    expect(result).toContain('metric,value');
  });
});

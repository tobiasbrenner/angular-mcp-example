import { inject, provideExperimentalWebMcpTools } from '@angular/core';
import { textResult } from '../webmcp/tool-result';
import { DashboardReports } from './dashboard-reports';

/**
 * Docs example: "Provide tools for a route"
 * https://angular.dev/ai/webmcp#provide-tools-for-a-route
 *
 * Used in the `providers` of the `dashboard` route. Together with
 * `withAutoCleanupInjectors()` the tool is unregistered as soon as the user leaves the route.
 */
export function provideDashboardTools() {
  return provideExperimentalWebMcpTools([
    {
      name: 'exportDashboardReports',
      description:
        'Exports the current organizer dashboard analytics (attendees, pizzas, talks) as CSV.',
      execute: () => {
        // Route-scoped services can be injected, because `execute` runs in the route's injector.
        const report = inject(DashboardReports).export('agent');

        return textResult(
          `Dashboard export successfully triggered at ${report.exportedAt}.\n\n${report.csv}`,
        );
      },
    },
  ]);
}

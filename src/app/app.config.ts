import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideExperimentalWebMcpForms } from '@angular/forms/signals';
import { provideRouter, withAutoCleanupInjectors } from '@angular/router';
import { routes } from './app.routes';
import { provideOrganizerTools } from './attendees/organizer-tools';
import { provideQuestionTools } from './questions/question-tools';
import { provideMeetupTools } from './webmcp/meetup-tools';
import { provideWebMcpUsageTracking } from './webmcp/provide-webmcp-usage-tracking';

export const appConfig: ApplicationConfig = {
  providers: [
    // Example 7: must come first, so every tool registered afterwards is tracked.
    provideWebMcpUsageTracking(),
    provideBrowserGlobalErrorListeners(),
    // Without `withAutoCleanupInjectors()` route-level WebMCP tools (example 2) would stay
    // registered after the user navigates away from the route.
    provideRouter(routes, withAutoCleanupInjectors()),
    // Example 1: tools that live as long as the application.
    provideMeetupTools(),
    // Example 4: lets Signal Forms opt in to become WebMCP tools.
    provideExperimentalWebMcpForms(),
    // Example 5: tools that only exist while an organizer is signed in.
    provideOrganizerTools(),
    // Example 6: a rate-limited tool.
    provideQuestionTools(),
  ],
};

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface DemoExample {
  step: number;
  title: string;
  api: string;
  tools: string[];
  file: string;
  route: string;
  docs: string;
  prompt: string;
}

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home-page.html',
})
export class HomePage {
  protected readonly examples: DemoExample[] = [
    {
      step: 1,
      title: 'Provide tools for the application',
      api: 'provideExperimentalWebMcpTools()',
      tools: ['greet', 'searchTalks'],
      file: 'src/app/webmcp/meetup-tools.ts',
      route: '/talks',
      docs: 'https://angular.dev/ai/webmcp#provide-tools-for-the-application',
      prompt: 'Which beginner talks are on the agenda?',
    },
    {
      step: 2,
      title: 'Provide tools for a route',
      api: 'Route providers + withAutoCleanupInjectors()',
      tools: ['exportDashboardReports'],
      file: 'src/app/dashboard/dashboard-tools.ts',
      route: '/dashboard',
      docs: 'https://angular.dev/ai/webmcp#provide-tools-for-a-route',
      prompt: 'Export the dashboard report for me.',
    },
    {
      step: 3,
      title: 'Provide tools within services',
      api: 'declareExperimentalWebMcpTool()',
      tools: ['getPizzaCount', 'orderPizza'],
      file: 'src/app/pizza/pizza-counter.ts',
      route: '/pizza',
      docs: 'https://angular.dev/ai/webmcp#provide-tools-within-services',
      prompt: 'Do we have enough pizza for everyone? If not, order veggie pizza.',
    },
    {
      step: 4,
      title: 'Implicit tools in Signal Forms',
      api: 'provideExperimentalWebMcpForms() + experimentalWebMcpTool',
      tools: ['registerAttendee'],
      file: 'src/app/rsvp/rsvp-page.ts',
      route: '/rsvp',
      docs: 'https://angular.dev/ai/webmcp#implicit-tools-in-signal-forms',
      prompt: 'Register Grace Hopper (grace@example.com) – she loves Signals and AI.',
    },
    {
      step: 5,
      title: 'Security: tools depend on the user context',
      api: 'declareExperimentalWebMcpTool(tool, injector) + role checks + human confirmation',
      tools: ['getCurrentUser', 'listAttendeeContacts', 'removeAttendee'],
      file: 'src/app/attendees/organizer-tools.ts',
      route: '/attendees',
      docs: 'https://angular.dev/ai/webmcp#best-practices',
      prompt: 'Remove mallory@example.com from the meetup.',
    },
    {
      step: 6,
      title: 'Rate-limited tool',
      api: 'withRateLimit(tool, { maxCalls, windowMs })',
      tools: ['submitQuestion'],
      file: 'src/app/questions/question-tools.ts',
      route: '/questions',
      docs: 'https://angular.dev/ai/webmcp#validate-tool-inputs',
      prompt: 'Ask five different questions about the WebMCP talk.',
    },
    {
      step: 7,
      title: 'Automatic usage tracking',
      api: 'provideWebMcpUsageTracking() – a registerTool interceptor',
      tools: ['(all tools)'],
      file: 'src/app/webmcp/provide-webmcp-usage-tracking.ts',
      route: '/usage',
      docs: 'https://angular.dev/ai/webmcp',
      prompt: 'Which tools did you use so far?',
    },
  ];
}

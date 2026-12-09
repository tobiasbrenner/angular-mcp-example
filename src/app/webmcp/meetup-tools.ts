import { inject, provideExperimentalWebMcpTools } from '@angular/core';
import * as z from 'zod';
import { CurrentUser } from '../auth/current-user';
import { MeetupHost } from '../meetup/meetup-host';
import { TalkCatalog } from '../meetup/talk-catalog';
import { jsonResult, textResult } from './tool-result';
import { parseToolInput, toInputSchema } from './zod-input';

export const SearchTalksInput = z.strictObject({
  query: z
    .string()
    .trim()
    .min(1)
    .describe('The search keywords, e.g. "signals", "beginner" or "mcp". All must match.'),
  maxResults: z
    .number()
    .int()
    .min(1)
    .max(20)
    .default(5)
    .describe('Maximum number of results to return.'),
});

/**
 * Docs example 1: "Provide tools for the application"
 * https://angular.dev/ai/webmcp#provide-tools-for-the-application
 *
 * These tools live as long as the application: they are registered when the app
 * initializes and unregistered when it is destroyed. `execute` runs in the
 * injection context of the root injector, so `inject()` works inside of it.
 */
export function provideMeetupTools() {
  return provideExperimentalWebMcpTools([
    {
      name: 'greet',
      description: 'Greets the agent and tells it which meetup this app is about.',
      annotations: { readOnlyHint: true },
      execute: () => {
        const host = inject(MeetupHost);

        return textResult(host.sayHello());
      },
    },
    {
      name: 'getCurrentUser',
      description:
        'Tells the agent on whose behalf it is acting: the signed-in user and their role.',
      annotations: { readOnlyHint: true },
      execute: () => {
        const { name, role } = inject(CurrentUser).user();
        return jsonResult({ name, role, signedIn: role !== 'guest' });
      },
    },
    /**
     * Docs example 2: "Define tool parameters"
     * https://angular.dev/ai/webmcp#define-tool-parameters
     *
     * Instead of a hand-written JSON schema, the schema is generated from Zod and the
     * same Zod schema validates the arguments at runtime.
     */
    {
      name: 'searchTalks',
      description: 'Searches the talks of the meetup by title, speaker, level or tag.',
      annotations: { readOnlyHint: true },
      inputSchema: toInputSchema(SearchTalksInput),
      execute: (args) => {
        const input = parseToolInput(SearchTalksInput, args);
        if (!input.success) return input.error;

        const { query, maxResults } = input.data;
        const talks = inject(TalkCatalog).search(query, maxResults);
        if (talks.length === 0) {
          return textResult(`No talks found for "${query}".`);
        }
        return jsonResult(
          talks.map(({ id, title, speaker, level, durationMinutes, tags }) => ({
            id,
            title,
            speaker,
            level,
            durationMinutes,
            tags,
          })),
        );
      },
    },
  ]);
}

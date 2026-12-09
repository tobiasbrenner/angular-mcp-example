import { inject, provideExperimentalWebMcpTools } from '@angular/core';
import * as z from 'zod';
import { CurrentUser } from '../auth/current-user';
import { TALKS } from '../meetup/talks';
import { errorResult, textResult } from '../webmcp/tool-result';
import { withRateLimit } from '../webmcp/with-rate-limit';
import { parseToolInput, toInputSchema } from '../webmcp/zod-input';
import { QuestionBoard } from './question-board';

export const QUESTION_RATE_LIMIT = { maxCalls: 3, windowMs: 60_000 };

export const SubmitQuestionInput = z.strictObject({
  talkId: z
    .enum(TALKS.map((talk) => talk.id))
    .describe('Id of the talk the question is for (see searchTalks).'),
  question: z.string().trim().min(10).max(280).describe('The question for the speaker.'),
});

/**
 * Example 6: a rate-limited tool.
 * Each signed-in user may submit at most 3 questions per minute through an agent.
 */
export function provideQuestionTools() {
  return provideExperimentalWebMcpTools([
    withRateLimit(
      {
        name: 'submitQuestion',
        description: 'Submits a question for the Q&A of a talk on behalf of the signed-in user.',
        annotations: { consequentialHint: true },
        inputSchema: toInputSchema(SubmitQuestionInput),
        execute: (args) => {
          const user = inject(CurrentUser).user();
          if (user.role === 'guest') {
            return errorResult(
              'Only signed-in users can submit questions. Ask the user to sign in.',
            );
          }

          const input = parseToolInput(SubmitQuestionInput, args);
          if (!input.success) return input.error;

          const question = inject(QuestionBoard).submit({
            talkId: input.data.talkId,
            text: input.data.question,
            author: user.name,
            via: 'agent',
          });
          return textResult(
            `Question #${question.id} submitted for "${question.talkId}" as ${user.name}.`,
          );
        },
      },
      QUESTION_RATE_LIMIT,
    ),
  ]);
}

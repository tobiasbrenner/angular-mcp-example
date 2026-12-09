import { WebMcpToolDescriptor, WebMcpToolExecute, inject } from '@angular/core';
import { CurrentUser } from '../auth/current-user';
import { errorResult } from './tool-result';
import { RateLimit, ToolRateLimiter } from './tool-rate-limiter';

/**
 * Wraps a tool so each user can call it at most `maxCalls` times per `windowMs`.
 *
 * Agents can get stuck in loops or be tricked (prompt injection) into spamming a tool.
 * A rate limit caps the damage, and the error result tells the agent when to retry.
 * The limiter is injected inside `execute`, which runs in the tool's injection context.
 */
export function withRateLimit<S extends object>(
  tool: WebMcpToolDescriptor<S>,
  limit: RateLimit,
): WebMcpToolDescriptor<S> {
  const execute: WebMcpToolExecute<S> = (args, client) => {
    const user = inject(CurrentUser).user();
    const decision = inject(ToolRateLimiter).tryAcquire(`${tool.name}:${user.id}`, limit);

    if (!decision.allowed) {
      const retryAfterSeconds = Math.ceil(decision.retryAfterMs / 1000);
      return errorResult(
        `Rate limit exceeded: ${tool.name} allows ${limit.maxCalls} calls per ${limit.windowMs / 1000}s. ` +
          `Retry in ${retryAfterSeconds}s – do not retry automatically before that.`,
      );
    }
    return tool.execute(args, client);
  };

  return {
    ...tool,
    description: `${tool.description} Rate limit: ${limit.maxCalls} calls per ${limit.windowMs / 1000}s.`,
    execute,
  };
}

import { Service } from '@angular/core';

export interface RateLimit {
  /** Maximum number of calls allowed within the window. */
  maxCalls: number;
  /** Length of the sliding window in milliseconds. */
  windowMs: number;
}

export type RateLimitDecision =
  { allowed: true; remaining: number } | { allowed: false; retryAfterMs: number };

/** Sliding-window rate limiter, keyed e.g. by tool name and user. */
@Service()
export class ToolRateLimiter {
  private readonly calls = new Map<string, number[]>();

  tryAcquire(key: string, { maxCalls, windowMs }: RateLimit): RateLimitDecision {
    const now = Date.now();
    const recent = (this.calls.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);

    if (recent.length >= maxCalls) {
      this.calls.set(key, recent);
      return { allowed: false, retryAfterMs: windowMs - (now - recent[0]) };
    }

    recent.push(now);
    this.calls.set(key, recent);
    return { allowed: true, remaining: maxCalls - recent.length };
  }
}

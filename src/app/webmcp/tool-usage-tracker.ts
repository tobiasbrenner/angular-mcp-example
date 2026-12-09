import { Service, computed, inject, signal } from '@angular/core';
import { CurrentUser } from '../auth/current-user';

export type ToolCallOutcome = 'success' | 'error-result' | 'exception';

export interface ToolCallRecord {
  id: number;
  tool: string;
  user: string;
  startedAt: string;
  durationMs: number;
  outcome: ToolCallOutcome;
  /** Arguments with sensitive values redacted. */
  args: Record<string, unknown>;
}

export interface ToolUsageStats {
  tool: string;
  calls: number;
  errors: number;
  avgDurationMs: number;
}

const SENSITIVE_KEY = /email|password|token|secret|phone/i;
const MAX_RECORDS = 200;

/**
 * Records every WebMCP tool call. Fed automatically by `provideWebMcpUsageTracking()`,
 * so individual tools don't need to know about it.
 */
@Service()
export class ToolUsageTracker {
  private readonly currentUser = inject(CurrentUser);
  private nextId = 1;
  private readonly _records = signal<readonly ToolCallRecord[]>([]);

  readonly records = this._records.asReadonly();

  readonly stats = computed<ToolUsageStats[]>(() => {
    const byTool = new Map<string, ToolCallRecord[]>();
    for (const record of this._records()) {
      byTool.set(record.tool, [...(byTool.get(record.tool) ?? []), record]);
    }
    return [...byTool.entries()]
      .map(([tool, records]) => ({
        tool,
        calls: records.length,
        errors: records.filter((r) => r.outcome !== 'success').length,
        avgDurationMs: records.reduce((sum, r) => sum + r.durationMs, 0) / records.length,
      }))
      .sort((a, b) => b.calls - a.calls || a.tool.localeCompare(b.tool));
  });

  /** Returns a copy of `tool` whose `execute` reports every call to this tracker. */
  wrap<T extends WebMCP.ModelContextTool>(tool: T): T {
    const execute: WebMCP.ToolExecuteCallback = async (args, client) => {
      const startedAt = new Date();
      const start = performance.now();
      const user = this.currentUser.user().name;
      try {
        const result = await tool.execute(args, client);
        this.record(
          tool.name,
          user,
          startedAt,
          performance.now() - start,
          isErrorResult(result) ? 'error-result' : 'success',
          args,
        );
        return result;
      } catch (error) {
        this.record(tool.name, user, startedAt, performance.now() - start, 'exception', args);
        throw error;
      }
    };
    return { ...tool, execute };
  }

  private record(
    tool: string,
    user: string,
    startedAt: Date,
    durationMs: number,
    outcome: ToolCallOutcome,
    args: Record<string, unknown>,
  ): void {
    const entry: ToolCallRecord = {
      id: this.nextId++,
      tool,
      user,
      startedAt: startedAt.toISOString(),
      durationMs: Math.round(durationMs * 10) / 10,
      outcome,
      args: redact(args),
    };
    this._records.update((records) => [entry, ...records].slice(0, MAX_RECORDS));
    // In a real app, send this to your analytics / audit backend instead.
    console.info('[webmcp] tool call', entry);
  }
}

function isErrorResult(result: unknown): boolean {
  if (typeof result !== 'object' || result === null) {
    return false;
  }
  const { isError, success } = result as { isError?: unknown; success?: unknown };
  return isError === true || success === false;
}

function redact(args: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(args ?? {}).map(([key, value]) => [
      key,
      SENSITIVE_KEY.test(key) ? '[redacted]' : value,
    ]),
  );
}

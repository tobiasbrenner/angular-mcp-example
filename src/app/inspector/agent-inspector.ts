import { JsonPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, linkedSignal, signal } from '@angular/core';
import { WEBMCP_RUNTIME, getModelContext } from '../webmcp/model-context';
import { exampleArgs, formatToolResult } from './schema-utils';

interface LogEntry {
  id: number;
  time: string;
  kind: 'added' | 'removed' | 'call' | 'info';
  message: string;
}

/**
 * A tiny stand-in for a browser agent: it discovers tools via `getTools()`,
 * listens to `toolchange`/`toolactivated` and runs tools via `executeTool()`.
 */
@Component({
  selector: 'app-agent-inspector',
  imports: [JsonPipe],
  templateUrl: './agent-inspector.html',
  styleUrl: './agent-inspector.css',
})
export class AgentInspector {
  protected readonly runtime = inject(WEBMCP_RUNTIME);

  private readonly context = getModelContext();
  protected readonly canInspect =
    typeof this.context?.getTools === 'function' && typeof this.context?.executeTool === 'function';

  protected readonly tools = signal<WebMCP.RegisteredTool[]>([]);
  protected readonly selectedName = signal<string | null>(null);
  protected readonly selectedTool = computed(() =>
    this.tools().find((t) => t.name === this.selectedName()),
  );
  protected readonly args = linkedSignal(() =>
    JSON.stringify(exampleArgs(this.selectedTool()?.inputSchema), null, 2),
  );
  protected readonly running = signal(false);
  protected readonly result = signal<{ text: string; isError: boolean } | null>(null);
  protected readonly log = signal<LogEntry[]>([]);

  private knownNames: Set<string> | null = null;
  private refreshId = 0;
  private logId = 0;

  constructor() {
    const context = this.context;
    if (!context || !this.canInspect) {
      return;
    }

    const onToolChange = () => void this.refresh();
    const onToolActivated = (event: ToolActivatedEvent) =>
      this.addLog('call', `${event.toolName} activated`);
    context.addEventListener('toolchange', onToolChange);
    context.addEventListener('toolactivated', onToolActivated);
    inject(DestroyRef).onDestroy(() => {
      context.removeEventListener('toolchange', onToolChange);
      context.removeEventListener('toolactivated', onToolActivated);
    });

    void this.refresh();
  }

  protected select(name: string): void {
    this.selectedName.set(name);
    this.result.set(null);
  }

  protected async execute(): Promise<void> {
    const tool = this.selectedTool();
    if (!tool || !this.context) {
      return;
    }

    let input: unknown;
    try {
      input = JSON.parse(this.args() || '{}');
    } catch {
      this.result.set({ text: 'Arguments are not valid JSON.', isError: true });
      return;
    }

    this.running.set(true);
    try {
      const serialized = await this.context.executeTool(tool, input as object);
      this.result.set(formatToolResult(serialized));
    } catch (error) {
      const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      this.result.set({ text: message, isError: true });
    } finally {
      this.running.set(false);
    }
  }

  private async refresh(): Promise<void> {
    const id = ++this.refreshId;
    const tools = await this.context!.getTools();
    if (id !== this.refreshId) {
      return;
    }

    const names = new Set(tools.map((t) => t.name));
    if (this.knownNames === null) {
      this.addLog('info', `Discovered ${names.size} tools`);
    } else {
      for (const name of names)
        if (!this.knownNames.has(name)) this.addLog('added', `${name} registered`);
      for (const name of this.knownNames)
        if (!names.has(name)) this.addLog('removed', `${name} unregistered`);
    }
    this.knownNames = names;
    this.tools.set(tools);
  }

  private addLog(kind: LogEntry['kind'], message: string): void {
    const entry: LogEntry = {
      id: ++this.logId,
      time: new Date().toLocaleTimeString(),
      kind,
      message,
    };
    this.log.update((log) => [entry, ...log].slice(0, 30));
  }
}

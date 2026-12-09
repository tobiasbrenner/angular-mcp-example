type RegisteredEntry = { tool: WebMCP.ModelContextTool; window: Window };

/**
 * Minimal in-memory WebMCP `ModelContext` for unit tests.
 *
 * jsdom has no WebMCP and `@w3c/webmcp-polyfill` relies on real browser window internals,
 * so tests install this fake on `document.modelContext` instead. It mimics the parts of the
 * draft Angular and the agent inspector rely on: registration with abort signals, discovery,
 * execution with JSON-serialized results and the `toolchange`/`toolactivated` events.
 */
export class FakeModelContext extends EventTarget {
  private readonly tools = new Map<string, RegisteredEntry>();

  ontoolchange = null;
  ontoolactivated = null;
  ontoolcancel = null;

  async registerTool(
    tool: WebMCP.ModelContextTool,
    options?: WebMCP.ModelContextRegisterToolOptions,
  ): Promise<void> {
    if (this.tools.has(tool.name)) {
      throw new DOMException(
        `A tool named ${tool.name} is already registered`,
        'InvalidStateError',
      );
    }
    options?.signal?.throwIfAborted();
    this.tools.set(tool.name, { tool, window });
    options?.signal?.addEventListener(
      'abort',
      () => {
        this.tools.delete(tool.name);
        this.dispatchEvent(new Event('toolchange'));
      },
      { once: true },
    );
    this.dispatchEvent(new Event('toolchange'));
  }

  async getTools(): Promise<WebMCP.RegisteredTool[]> {
    return [...this.tools.values()]
      .map(({ tool, window }) => ({
        name: tool.name,
        title: tool.title ?? '',
        description: tool.description,
        inputSchema: tool.inputSchema,
        ...('outputSchema' in tool ? { outputSchema: tool.outputSchema } : {}),
        annotations: tool.annotations,
        window,
        origin: location.origin,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async executeTool(
    tool: Pick<WebMCP.RegisteredTool, 'name'>,
    input: object = {},
  ): Promise<string> {
    const entry = this.tools.get(tool.name);
    if (!entry) {
      throw new DOMException(
        'The requested tool was not found or is not accessible.',
        'NotFoundError',
      );
    }
    const event = new Event('toolactivated') as Event & { toolName: string };
    event.toolName = tool.name;
    this.dispatchEvent(event);

    const args = JSON.parse(JSON.stringify(input)) as Record<string, unknown>;
    const result = await entry.tool.execute(args, { signal: new AbortController().signal });
    return JSON.stringify(result);
  }

  /** Test helper: executes a tool by name and returns the joined text content. */
  async call(name: string, input: object = {}): Promise<string> {
    const result = JSON.parse(await this.executeTool({ name }, input)) as {
      content?: { text: string }[];
    };
    return result.content?.map((part) => part.text).join('\n') ?? '';
  }

  async callJson(name: string, input: object = {}): Promise<unknown> {
    return JSON.parse(await this.executeTool({ name }, input));
  }

  async toolNames(): Promise<string[]> {
    return (await this.getTools()).map((tool) => tool.name);
  }
}

export function installFakeModelContext(): FakeModelContext {
  const context = new FakeModelContext();
  Object.defineProperty(document, 'modelContext', { value: context, configurable: true });
  return context;
}

export function uninstallFakeModelContext(): void {
  Reflect.deleteProperty(document, 'modelContext');
}

/** Angular registers tools asynchronously; give pending registrations a chance to settle. */
export function flushRegistrations(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}

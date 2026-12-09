import { DestroyRef, inject, provideEnvironmentInitializer } from '@angular/core';
import { getModelContext } from './model-context';
import { ToolUsageTracker } from './tool-usage-tracker';

/**
 * Example 7: automatic usage tracking for *every* WebMCP tool.
 *
 * Intercepts `modelContext.registerTool()` and wraps each tool's `execute` before it reaches
 * the browser – no matter whether the tool comes from `provideExperimentalWebMcpTools`,
 * `declareExperimentalWebMcpTool` or a Signal Form. Think of it as an HTTP interceptor for tools.
 *
 * Must be listed before any other WebMCP provider so it is installed before the first registration.
 */
export function provideWebMcpUsageTracking() {
  return provideEnvironmentInitializer(() => {
    const context = getModelContext();
    if (!context || Object.hasOwn(context, 'registerTool')) {
      return;
    }

    const tracker = inject(ToolUsageTracker);
    const registerTool = context.registerTool.bind(context);

    Object.defineProperty(context, 'registerTool', {
      configurable: true,
      value: (tool: WebMCP.ModelContextTool, options?: WebMCP.ModelContextRegisterToolOptions) =>
        registerTool(tracker.wrap(tool), options),
    });

    inject(DestroyRef).onDestroy(() => Reflect.deleteProperty(context, 'registerTool'));
  });
}

import { InjectionToken } from '@angular/core';

/**
 * Where `document.modelContext` comes from at runtime:
 * - `native`: the browser ships WebMCP (e.g. Chrome with the WebMCP flag enabled).
 * - `polyfill`: `@w3c/webmcp-polyfill` installed it because no native implementation exists.
 * - `unavailable`: neither (e.g. insecure context).
 */
export type WebMcpRuntime = 'native' | 'polyfill' | 'unavailable';

export const WEBMCP_RUNTIME = new InjectionToken<WebMcpRuntime>('WEBMCP_RUNTIME', {
  factory: () => (getModelContext() ? 'native' : 'unavailable'),
});

/**
 * Resolves the WebMCP `ModelContext` the same way Angular does internally:
 * the current draft exposes it on `document`, earlier drafts used `navigator`.
 */
export function getModelContext(): WebMCP.ModelContext | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const navigatorWithContext = navigator as Navigator & { modelContext?: WebMCP.ModelContext };
  return document.modelContext ?? navigatorWithContext.modelContext;
}

import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { installWebMCP } from '@w3c/webmcp-polyfill';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { WEBMCP_RUNTIME, WebMcpRuntime, getModelContext } from './app/webmcp/model-context';

// The polyfill never replaces a native implementation, so this works in every browser.
// It must run before Angular registers the first tool.
const hasNativeWebMcp = getModelContext() !== undefined;
if (!hasNativeWebMcp) {
  installWebMCP();
}
const runtime: WebMcpRuntime = hasNativeWebMcp
  ? 'native'
  : getModelContext()
    ? 'polyfill'
    : 'unavailable';

bootstrapApplication(
  App,
  mergeApplicationConfig(appConfig, {
    providers: [{ provide: WEBMCP_RUNTIME, useValue: runtime }],
  }),
).catch((err) => console.error(err));

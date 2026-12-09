/**
 * Tool results follow the MCP "content" convention used throughout the Angular docs:
 * a list of content parts the agent can read.
 */
export interface ToolResult {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

export function textResult(text: string): ToolResult {
  return { content: [{ type: 'text', text }] };
}

export function jsonResult(data: unknown): ToolResult {
  return textResult(JSON.stringify(data, null, 2));
}

export function errorResult(text: string): ToolResult {
  return { ...textResult(text), isError: true };
}

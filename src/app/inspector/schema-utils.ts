/**
 * Builds a placeholder argument object from a tool's JSON schema, so the inspector
 * can pre-fill the arguments editor like an agent would.
 */
export function exampleArgs(schema: unknown): unknown {
  if (!isRecord(schema)) {
    return {};
  }
  if (Array.isArray(schema['enum']) && schema['enum'].length > 0) {
    return schema['enum'][0];
  }
  switch (schema['type']) {
    case 'string':
      return '';
    case 'number':
    case 'integer':
      return 0;
    case 'boolean':
      return false;
    case 'array':
      return [exampleArgs(schema['items'])];
    default: {
      const properties = isRecord(schema['properties']) ? schema['properties'] : {};
      return Object.fromEntries(
        Object.entries(properties).map(([key, value]) => [key, exampleArgs(value)]),
      );
    }
  }
}

/** `executeTool()` resolves with a JSON string. Unwrap MCP-style `content` parts for readability. */
export function formatToolResult(serialized: string): { text: string; isError: boolean } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return { text: serialized, isError: false };
  }

  if (isRecord(parsed) && Array.isArray(parsed['content'])) {
    const text = parsed['content']
      .map((part: unknown) =>
        isRecord(part) && typeof part['text'] === 'string' ? part['text'] : JSON.stringify(part),
      )
      .join('\n');
    return { text, isError: parsed['isError'] === true };
  }
  return {
    text: JSON.stringify(parsed, null, 2),
    isError: isRecord(parsed) && parsed['success'] === false,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

import * as z from 'zod';
import { ToolResult, errorResult } from './tool-result';

/**
 * Converts a Zod schema into the JSON schema that is advertised to agents as `inputSchema`.
 * The Zod schema stays the single source of truth for both the contract and runtime validation.
 */
export function toInputSchema(schema: z.ZodObject): object {
  const { $schema: _, ...inputSchema } = z.toJSONSchema(schema, { io: 'input' });
  return inputSchema;
}

export type ParsedToolInput<T> = { success: true; data: T } | { success: false; error: ToolResult };

/**
 * Angular does not validate agent input against `inputSchema`, so every tool parses its
 * arguments. Invalid input becomes an error result the agent can read and self-correct from.
 */
export function parseToolInput<S extends z.ZodType>(
  schema: S,
  args: unknown,
): ParsedToolInput<z.output<S>> {
  const result = schema.safeParse(args);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: errorResult(`Invalid input:\n${z.prettifyError(result.error)}`) };
}

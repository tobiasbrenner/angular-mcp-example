import { exampleArgs, formatToolResult } from './schema-utils';

describe('schema-utils', () => {
  it('builds example arguments from a JSON schema', () => {
    expect(
      exampleArgs({
        type: 'object',
        properties: {
          name: { type: 'string' },
          count: { type: 'integer' },
          enabled: { type: 'boolean' },
          topping: { type: 'string', enum: ['salami', 'funghi'] },
          tags: { type: 'array', items: { type: 'string' } },
        },
      }),
    ).toEqual({ name: '', count: 0, enabled: false, topping: 'salami', tags: [''] });
  });

  it('uses an empty object for tools without a schema', () => {
    expect(exampleArgs(undefined)).toEqual({});
  });

  it('unwraps MCP text content', () => {
    expect(
      formatToolResult(JSON.stringify({ content: [{ type: 'text', text: 'Hi' }], isError: true })),
    ).toEqual({
      text: 'Hi',
      isError: true,
    });
  });

  it('pretty-prints other JSON results', () => {
    expect(formatToolResult('{"a":1}')).toEqual({ text: '{\n  "a": 1\n}', isError: false });
  });

  it('flags structured results with success: false as errors', () => {
    expect(formatToolResult('{"success":false,"errors":["x"]}').isError).toBe(true);
  });
});

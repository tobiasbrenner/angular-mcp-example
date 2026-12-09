import * as z from 'zod';
import { parseToolInput, toInputSchema } from './zod-input';

const Input = z.strictObject({
  query: z.string().min(1).describe('Keywords'),
  limit: z.number().int().default(5),
});

describe('zod-input', () => {
  it('converts a Zod schema into an agent-facing JSON schema', () => {
    expect(toInputSchema(Input)).toEqual({
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1, description: 'Keywords' },
        limit: {
          type: 'integer',
          default: 5,
          minimum: expect.any(Number),
          maximum: expect.any(Number),
        },
      },
      required: ['query'],
      additionalProperties: false,
    });
  });

  it('returns typed data for valid input', () => {
    expect(parseToolInput(Input, { query: 'signals' })).toEqual({
      success: true,
      data: { query: 'signals', limit: 5 },
    });
  });

  it('returns a readable error result for invalid input', () => {
    const result = parseToolInput(Input, { query: 42, extra: true });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.isError).toBe(true);
      expect(result.error.content[0].text).toContain('Unrecognized key: "extra"');
      expect(result.error.content[0].text).toContain('at query');
    }
  });
});

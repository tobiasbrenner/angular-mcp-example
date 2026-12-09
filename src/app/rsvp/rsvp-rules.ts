import * as z from 'zod';

/**
 * Format rules for the RSVP form, applied with `validateStandardSchema()`.
 *
 * Presence checks stay as `required()` rules in the form schema, because Angular derives the
 * `required` list of the implicit WebMCP tool's JSON schema from them.
 */
export const RsvpRules = z.object({
  email: z.string().refine((value) => !value || z.email().safeParse(value).success, {
    message: 'Please provide a valid email address.',
  }),
  experienceYears: z
    .number()
    .int('Experience must be a whole number of years.')
    .min(0, 'Experience cannot be negative.')
    .max(50, 'Please enter a realistic number of years.'),
  favoriteTopics: z
    .array(z.string().trim().min(1, 'Topics must not be empty.'))
    .min(1, 'Pick at least one favorite topic.'),
});

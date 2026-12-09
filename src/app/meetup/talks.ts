export type TalkLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Talk {
  id: string;
  title: string;
  speaker: string;
  level: TalkLevel;
  durationMinutes: number;
  tags: string[];
  abstract: string;
}

export const TALKS: readonly Talk[] = [
  {
    id: 'webmcp',
    title: 'The Web Is Getting a New User: Angular WebMCP',
    speaker: 'Tobias Brenner',
    level: 'intermediate',
    durationMinutes: 40,
    tags: ['ai', 'mcp', 'webmcp', 'cli'],
    abstract: 'How the experimental WebMCP APIs let AI agents work inside Angular apps – safely.',
  },
  {
    id: 'signal-forms',
    title: 'Signal Forms Deep Dive',
    speaker: 'Mara Schmidt',
    level: 'intermediate',
    durationMinutes: 30,
    tags: ['forms', 'signals', 'validation'],
    abstract:
      'Schema-based validation, submission handling and custom controls with @angular/forms/signals.',
  },
  {
    id: 'zoneless',
    title: 'Zoneless in Production',
    speaker: 'Jonas Weber',
    level: 'advanced',
    durationMinutes: 30,
    tags: ['performance', 'zoneless', 'change-detection'],
    abstract:
      'Lessons learned from migrating a large enterprise app to OnPush and zoneless change detection.',
  },
  {
    id: 'resource-api',
    title: 'Async Data with resource() and httpResource()',
    speaker: 'Lea Fischer',
    level: 'beginner',
    durationMinutes: 20,
    tags: ['signals', 'http', 'data-fetching'],
    abstract: 'Loading, caching and error states for asynchronous data the signal way.',
  },
  {
    id: 'aria',
    title: 'Accessible Components with Angular Aria',
    speaker: 'Ali Yilmaz',
    level: 'beginner',
    durationMinutes: 25,
    tags: ['a11y', 'aria', 'components'],
    abstract: 'Headless, accessible building blocks for menus, tabs, listboxes and more.',
  },
  {
    id: 'vitest',
    title: 'From Karma to Vitest',
    speaker: 'Sophie Wagner',
    level: 'beginner',
    durationMinutes: 20,
    tags: ['testing', 'vitest', 'cli'],
    abstract: 'Migrating unit tests to the new default test runner of the Angular CLI.',
  },
];

import { Service, signal } from '@angular/core';
import { TALKS, Talk } from './talks';

/** Shared by the talks page (humans) and the `searchTalks` WebMCP tool (agents). */
@Service()
export class TalkCatalog {
  readonly talks = signal<readonly Talk[]>(TALKS).asReadonly();

  search(query: string, maxResults = 5): Talk[] {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return this.talks()
      .filter((talk) => {
        const haystack = [talk.title, talk.speaker, talk.abstract, talk.level, ...talk.tags]
          .join(' ')
          .toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, Math.max(0, maxResults));
  }
}

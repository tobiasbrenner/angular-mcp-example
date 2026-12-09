import { Component, computed, inject, signal } from '@angular/core';
import { TalkCatalog } from '../meetup/talk-catalog';

@Component({
  selector: 'app-talks-page',
  templateUrl: './talks-page.html',
})
export class TalksPage {
  private readonly catalog = inject(TalkCatalog);

  protected readonly query = signal('');
  protected readonly results = computed(() =>
    this.query().trim()
      ? this.catalog.search(this.query(), Number.POSITIVE_INFINITY)
      : this.catalog.talks(),
  );
}

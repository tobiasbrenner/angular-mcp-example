import { Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, minLength, required } from '@angular/forms/signals';
import { CurrentUser } from '../auth/current-user';
import { TalkCatalog } from '../meetup/talk-catalog';
import { QUESTION_RATE_LIMIT } from './question-tools';
import { QuestionBoard } from './question-board';

@Component({
  selector: 'app-questions-page',
  imports: [FormField, FormRoot],
  templateUrl: './questions-page.html',
})
export class QuestionsPage {
  protected readonly board = inject(QuestionBoard);
  protected readonly currentUser = inject(CurrentUser);
  protected readonly talks = inject(TalkCatalog).talks;
  protected readonly limit = QUESTION_RATE_LIMIT;

  private readonly talkTitles = computed(
    () => new Map(this.talks().map((talk) => [talk.id, talk.title])),
  );

  private readonly draft = signal({ talkId: this.talks()[0].id, text: '' });

  protected readonly questionForm = form(
    this.draft,
    (f) => {
      required(f.text, { message: 'Please enter a question.' });
      minLength(f.text, 10, { message: 'Questions need at least 10 characters.' });
      maxLength(f.text, 280, { message: 'Questions can have at most 280 characters.' });
    },
    {
      submission: {
        action: async (question) => {
          const { talkId, text } = question().value();
          this.board.submit({ talkId, text, author: this.currentUser.user().name, via: 'human' });
          this.draft.update((d) => ({ ...d, text: '' }));
          return undefined;
        },
      },
    },
  );

  protected titleOf(talkId: string): string {
    return this.talkTitles().get(talkId) ?? talkId;
  }
}

import { Service, signal } from '@angular/core';

export interface Question {
  id: number;
  talkId: string;
  text: string;
  author: string;
  via: 'human' | 'agent';
}

@Service()
export class QuestionBoard {
  private nextId = 1;
  private readonly _questions = signal<readonly Question[]>([]);

  readonly questions = this._questions.asReadonly();

  submit(question: Omit<Question, 'id'>): Question {
    const created = { ...question, id: this.nextId++ };
    this._questions.update((questions) => [created, ...questions]);
    return created;
  }
}

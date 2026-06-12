import { Injectable, Signal, signal } from '@angular/core';

/** Pure helper: lowercase + NFD normalization + diacritic removal (FR-018). */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly termState = signal<string>('');

  /** Raw search term as typed (un-normalized). '' = no filter. */
  readonly term: Signal<string> = this.termState.asReadonly();

  setTerm(term: string): void {
    this.termState.set(term);
  }

  clear(): void {
    this.termState.set('');
  }
}

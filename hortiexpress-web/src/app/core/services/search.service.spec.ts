import { TestBed } from '@angular/core/testing';
import { SearchService, normalizeText } from './search.service';

describe('normalizeText', () => {
  it('lowercases the value', () => {
    expect(normalizeText('Morango')).toBe('morango');
  });

  it('strips diacritics so accented and plain text compare equal (FR-018)', () => {
    expect(normalizeText('LIMÃO')).toBe('limao');
    expect(normalizeText('Brócolis')).toBe('brocolis');
    expect(normalizeText('açaí')).toBe('acai');
  });

  it('returns an empty string unchanged', () => {
    expect(normalizeText('')).toBe('');
  });

  it('leaves unaccented text untouched', () => {
    expect(normalizeText('banana prata')).toBe('banana prata');
  });
});

describe('SearchService', () => {
  let service: SearchService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SearchService);
  });

  it('starts with an empty term', () => {
    expect(service.term()).toBe('');
  });

  describe('setTerm', () => {
    it('stores the term verbatim, without normalization', () => {
      service.setTerm('LIMÃO');

      expect(service.term()).toBe('LIMÃO');
    });

    it('reflects the latest value when called repeatedly', () => {
      service.setTerm('mor');
      service.setTerm('morango');

      expect(service.term()).toBe('morango');
    });
  });

  describe('clear', () => {
    it('resets the term to an empty string', () => {
      service.setTerm('tomate');

      service.clear();

      expect(service.term()).toBe('');
    });
  });
});

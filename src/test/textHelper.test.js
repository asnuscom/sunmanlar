import { describe, it, expect } from 'vitest';
import {
  normalizeTr,
  matchesPersonSearch,
  getParentSummary,
  extractYouTubeId
} from '../utils/textHelper';

describe('textHelper — Türkçe Arama, Adaşlık Özeti & YouTube Parser', () => {
  it('normalizeTr Türkçe büyük/küçük harfleri doğru normalize eder', () => {
    expect(normalizeTr('ALİ AĞA')).toBe('ali aga');
    expect(normalizeTr('İBRAHİM ŞEVKİ')).toBe('ibrahim sevki');
    expect(normalizeTr('IŞIK ÖZTÜRK ÇELİK')).toBe('isik ozturk celik');
  });

  it('matchesPersonSearch Türkçe karakter farkı gözetmeden eşleştirir', () => {
    const person = {
      firstName: 'İBRAHİM',
      lastName: 'SUNMAN',
      maidenName: 'ÖZTÜRK',
      nickname: 'Şevki Ağa'
    };
    expect(matchesPersonSearch(person, 'ibrahim')).toBe(true);
    expect(matchesPersonSearch(person, 'IBRAHIM')).toBe(true);
    expect(matchesPersonSearch(person, 'ozturk')).toBe(true);
    expect(matchesPersonSearch(person, 'sevki')).toBe(true);
    expect(matchesPersonSearch(person, 'mustafa')).toBe(false);
  });

  it('getParentSummary adaşları ayırt etmek için Baba/Anne veya Eş özeti döndürür', () => {
    const map = {
      F1: { id: 'F1', firstName: 'ALİ AĞA' },
      M1: { id: 'M1', firstName: 'RABİA' },
      S1: { id: 'S1', firstName: 'FATMA' },
      C1: { id: 'C1', firstName: 'MEHMET', fatherId: 'F1', motherId: 'M1', spouseIds: [] },
      C2: { id: 'C2', firstName: 'HASAN', fatherId: null, motherId: null, spouseIds: ['S1'] }
    };
    expect(getParentSummary(map.C1, map)).toBe('Baba: ALİ AĞA • Anne: RABİA');
    expect(getParentSummary(map.C2, map)).toBe('Eş: FATMA');
  });

  it('extractYouTubeId tüm YouTube URL formatlarından 11 karakterlik video ID çıkarır', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=12')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://example.com/not-youtube')).toBeNull();
    expect(extractYouTubeId('')).toBeNull();
  });
});

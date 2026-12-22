import { describe, expect, it } from 'vitest';
import { formatDate, lifespan, parseDate } from './dates';

describe('datas', () => {
  it.each([
    ['1932', '1932'],
    ['5/1932', '1932-05'],
    ['1/5/1932', '1932-05-01'],
    ['29/02/2024', '2024-02-29'],
    ['  ', null],
  ])('lê %j como %j', (text, expected) => {
    expect(parseDate(text)).toBe(expected);
  });

  it.each(['32', '30/02/1990', '13/1990', '1990-05-10', 'ontem', '0050'])('recusa %j', (text) => {
    expect(parseDate(text)).toBeUndefined();
  });

  it('mostra o dia gravado, sem deslocar pelo fuso horário', () => {
    expect(formatDate('1960-05-10')).toBe('10/05/1960');
    expect(parseDate(formatDate('1960-05-10'))).toBe('1960-05-10');
  });

  it('resume a vida em anos', () => {
    expect(lifespan({ birthDate: '1921', deathDate: '1994-03-01' })).toBe('1921–1994');
    expect(lifespan({ birthDate: '1984-05-10' })).toBe('1984');
    expect(lifespan({})).toBe('');
  });
});

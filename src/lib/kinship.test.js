import { describe, expect, it } from 'vitest';
import { FAMILY } from '../test/family';
import { indexById } from './family';
import { kinship } from './kinship';

const byId = indexById(FAMILY);

describe('parentesco', () => {
  it.each([
    ['marina', 'marina', 'pessoa central'],
    ['marina', 'helena', 'mãe'],
    ['marina', 'cecilia', 'avó materna'],
    ['marina', 'benedito', 'avô paterno'],
    ['iara', 'jacira', 'bisavó'],
    ['marina', 'caio', 'irmão'],
    ['marina', 'renato', 'meio-irmão'],
    ['marina', 'raul', 'tio materno'],
    ['marina', 'lourdes', 'tia paterna'],
    ['marina', 'taina', 'prima paterna'],
    ['marina', 'clara', 'sobrinha'],
    ['iara', 'lourdes', 'tia-avó'],
    ['iara', 'clara', 'prima materna'],
    ['iara', 'taina', 'parente distante'],
    ['cecilia', 'iara', 'bisneta'],
    ['taina', 'lourdes', 'mãe adotiva'],
    ['lourdes', 'taina', 'filha adotiva'],
  ])('para %s, %s é %s', (from, to, expected) => {
    expect(kinship(from, to, byId)).toBe(expected);
  });

  it.each([
    ['marina', 'tomas', 'cônjuge'],
    ['marina', 'sonia', 'madrasta'],
    ['tomas', 'helena', 'sogra'],
    ['helena', 'tomas', 'genro'],
    ['tomas', 'caio', 'cunhado'],
    ['caio', 'tomas', 'cunhado'],
    ['marina', 'davi', 'tio'],
    ['helena', 'renato', 'enteado'],
    ['tomas', 'taina', 'parente por afinidade'],
    ['marina', 'solto', 'sem ligação'],
  ])('por casamento, para %s, %s é %s', (from, to, expected) => {
    expect(kinship(from, to, byId)).toBe(expected);
  });
});

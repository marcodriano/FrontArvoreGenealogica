import { describe, expect, it } from 'vitest';
import { FAMILY } from '../test/family';
import { NODE_HEIGHT, NODE_WIDTH, layoutFamily, roundedPath } from './layout';

const { nodes, branches } = layoutFamily(FAMILY);
const at = Object.fromEntries(nodes.map((node) => [node.id, node]));

describe('desenho da árvore', () => {
  it('posiciona todas as pessoas, sem sobrepor ninguém', () => {
    expect(nodes).toHaveLength(FAMILY.length);
    for (const a of nodes) {
      for (const b of nodes) {
        if (a.id >= b.id) continue;
        const overlaps = Math.abs(a.x - b.x) < NODE_WIDTH && Math.abs(a.y - b.y) < NODE_HEIGHT;
        expect(overlaps, `${a.id} sobre ${b.id}`).toBe(false);
      }
    }
  });

  it('põe os pais acima dos filhos e os cônjuges na mesma altura', () => {
    for (const person of FAMILY) {
      person.parents.forEach((parent) => expect(at[parent.id].y).toBeLessThan(at[person.id].y));
      person.partners.forEach((partner) => expect(at[partner].y).toBe(at[person.id].y));
    }
  });

  it('deixa quem casou duas vezes entre os dois cônjuges', () => {
    const [left, right] = [at.sonia.x, at.helena.x].sort((a, b) => a - b);
    expect(at.antonio.x).toBeGreaterThan(left);
    expect(at.antonio.x).toBeLessThan(right);
  });

  it('traça um galho até cada filho, marcando a adoção', () => {
    const children = branches.filter((branch) => branch.kind === 'child');
    expect(children).toHaveLength(FAMILY.filter((person) => person.parents.length > 0).length);
    expect(children.find((branch) => branch.target === 'taina').type).toBe('adotiva');
    branches.forEach((branch) => expect(branch.path).not.toMatch(/NaN|undefined/));
  });

  it('aceita árvore vazia e vínculos com quem não está na lista', () => {
    expect(layoutFamily([])).toEqual({ nodes: [], branches: [] });
    const lonely = { ...FAMILY[0], parents: [{ id: 'sumiu', type: 'biologica' }], partners: ['sumiu'] };
    expect(layoutFamily([lonely]).nodes).toHaveLength(1);
  });

  it('ignora pontos repetidos ao arredondar cantos', () => {
    expect(roundedPath([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 40 }])).toBe('M 0 0 L 0 40');
  });
});

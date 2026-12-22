/**
 * Descobre o parentesco entre duas pessoas a partir dos vínculos gravados
 * (pais e cônjuges).
 *
 * Parentes de sangue ou adoção são descritos por dois números: quantas gerações
 * subir da pessoa central até o ancestral comum (up) e quantas descer dele até o
 * parente (down). Tio, por exemplo, é up 2 e down 1.
 */
const inflect = (gender, masculine, feminine, neutral) => {
  if (gender === 'masculino') return masculine;
  if (gender === 'feminino') return feminine;
  return neutral;
};

const ANCESTORS = [
  null,
  ['pai', 'mãe', 'pai ou mãe'],
  ['avô', 'avó', 'avô ou avó'],
  ['bisavô', 'bisavó', 'bisavô ou bisavó'],
  ['trisavô', 'trisavó', 'trisavô ou trisavó'],
  ['tetravô', 'tetravó', 'tetravô ou tetravó'],
];
const DESCENDANTS = [
  null,
  ['filho', 'filha', 'filho(a)'],
  ['neto', 'neta', 'neto(a)'],
  ['bisneto', 'bisneta', 'bisneto(a)'],
  ['trineto', 'trineta', 'trineto(a)'],
  ['tetraneto', 'tetraneta', 'tetraneto(a)'],
];
const COLLATERALS = {
  '1,1': ['irmão', 'irmã', 'irmão ou irmã'],
  '2,1': ['tio', 'tia', 'tio(a)'],
  '3,1': ['tio-avô', 'tia-avó', 'tio-avô ou tia-avó'],
  '4,1': ['tio-bisavô', 'tia-bisavó', 'tio-bisavô ou tia-bisavó'],
  '1,2': ['sobrinho', 'sobrinha', 'sobrinho(a)'],
  '1,3': ['sobrinho-neto', 'sobrinha-neta', 'sobrinho(a)-neto(a)'],
  '1,4': ['sobrinho-bisneto', 'sobrinha-bisneta', 'sobrinho(a)-bisneto(a)'],
  '2,2': ['primo', 'prima', 'primo(a)'],
  '2,3': ['filho de primo(a)', 'filha de primo(a)', 'filho(a) de primo(a)'],
  '3,3': ['primo de 2º grau', 'prima de 2º grau', 'primo(a) de 2º grau'],
};
const PARTNER_FAMILY = {
  '1,0': ['sogro', 'sogra', 'sogro(a)'],
  '1,1': ['cunhado', 'cunhada', 'cunhado(a)'],
  '0,1': ['enteado', 'enteada', 'enteado(a)'],
};
const RELATIVES_PARTNER = {
  '1,0': ['padrasto', 'madrasta', 'padrasto ou madrasta'],
  '0,1': ['genro', 'nora', 'genro ou nora'],
  '1,1': ['cunhado', 'cunhada', 'cunhado(a)'],
  '2,1': ['tio', 'tia', 'tio(a)'],
  '2,2': ['marido de primo(a)', 'esposa de primo(a)', 'cônjuge de primo(a)'],
  '1,2': ['marido de sobrinho(a)', 'esposa de sobrinho(a)', 'cônjuge de sobrinho(a)'],
  '0,2': ['marido de neto(a)', 'esposa de neto(a)', 'cônjuge de neto(a)'],
  '2,0': ['marido de avô ou avó', 'esposa de avô ou avó', 'cônjuge de avô ou avó'],
};

/** Map ancestral -> menor distância, incluindo a própria pessoa com distância 0. */
function ancestorsOf(id, byId) {
  const distances = new Map([[id, 0]]);
  const queue = [id];
  for (const current of queue) {
    for (const parent of byId.get(current)?.parents ?? []) {
      if (!distances.has(parent.id) && byId.has(parent.id)) {
        distances.set(parent.id, distances.get(current) + 1);
        queue.push(parent.id);
      }
    }
  }
  return distances;
}

function bloodRelation(fromId, toId, byId) {
  const fromAncestors = ancestorsOf(fromId, byId);
  const toAncestors = ancestorsOf(toId, byId);
  let best = null;
  for (const [ancestor, up] of fromAncestors) {
    const down = toAncestors.get(ancestor);
    if (down === undefined) continue;
    if (!best || up + down < best.up + best.down) best = { up, down };
  }
  return best;
}

/** "materno", "paterno" ou vazio quando não dá para saber (ou vem dos dois lados). */
function sideOf(from, targetId, down, byId) {
  const parents = from.parents
    .map((parent) => byId.get(parent.id))
    .filter((parent) => {
      const relation = parent && bloodRelation(parent.id, targetId, byId);
      return relation?.up === 1 && relation.down === down;
    });
  if (parents.length !== 1) return null;
  return parents[0].gender;
}

function bloodLabel(from, to, { up, down }, byId) {
  const { gender } = to;

  if (down === 0) {
    if (!ANCESTORS[up]) return 'antepassado(a)';
    const label = inflect(gender, ...ANCESTORS[up]);
    if (up === 1 && from.parents.find((parent) => parent.id === to.id)?.type === 'adotiva') {
      return `${label} ${inflect(gender, 'adotivo', 'adotiva', 'por adoção')}`;
    }
    return up === 2 ? withSide(label, from, to, down, byId) : label;
  }
  if (up === 0) {
    if (!DESCENDANTS[down]) return 'descendente';
    const label = inflect(gender, ...DESCENDANTS[down]);
    if (down === 1 && to.parents.find((parent) => parent.id === from.id)?.type === 'adotiva') {
      return `${label} ${inflect(gender, 'adotivo', 'adotiva', 'por adoção')}`;
    }
    return label;
  }
  if (up === 1 && down === 1) {
    const shared = from.parents.filter((parent) => to.parents.some((other) => other.id === parent.id));
    const bothKnown = from.parents.length >= 2 && to.parents.length >= 2;
    const label = inflect(gender, ...COLLATERALS['1,1']);
    if (shared.length === 1 && bothKnown) {
      return inflect(gender, 'meio-irmão', 'meia-irmã', 'meio-irmão ou meia-irmã');
    }
    return label;
  }

  const terms = COLLATERALS[`${up},${down}`];
  if (!terms) return 'parente distante';
  const label = inflect(gender, ...terms);
  return up === 2 && down <= 2 ? withSide(label, from, to, down, byId) : label;
}

function withSide(label, from, to, down, byId) {
  const side = sideOf(from, to.id, down, byId);
  const [masculine, feminine] = { masculino: ['paterno', 'paterna'], feminino: ['materno', 'materna'] }[side] ?? [];
  if (!masculine) return label;
  // Com gênero desconhecido o rótulo já tem duas formas ("tio(a)"); o lado ficaria confuso.
  return ['masculino', 'feminino'].includes(to.gender)
    ? `${label} ${inflect(to.gender, masculine, feminine, '')}`
    : label;
}

function isConnected(fromId, toId, byId) {
  const neighbors = new Map([...byId.keys()].map((id) => [id, new Set()]));
  const connect = (a, b) => {
    neighbors.get(a)?.add(b);
    neighbors.get(b)?.add(a);
  };
  for (const member of byId.values()) {
    member.parents.forEach((parent) => connect(member.id, parent.id));
    member.partners.forEach((partner) => connect(member.id, partner));
  }
  const seen = new Set([fromId]);
  for (const current of seen) neighbors.get(current)?.forEach((id) => seen.add(id));
  return seen.has(toId);
}

/** O que `toId` é de `fromId`, em português. */
export function kinship(fromId, toId, byId) {
  const from = byId.get(fromId);
  const to = byId.get(toId);
  if (!from || !to) return '';
  if (fromId === toId) return 'pessoa central';
  if (from.partners.includes(toId)) return 'cônjuge';

  const blood = bloodRelation(fromId, toId, byId);
  if (blood) return bloodLabel(from, to, blood, byId);

  const viaMarriage = [
    ...from.partners.map((partner) => [PARTNER_FAMILY, bloodRelation(partner, toId, byId)]),
    ...to.partners.map((partner) => [RELATIVES_PARTNER, bloodRelation(fromId, partner, byId)]),
  ];
  for (const [terms, relation] of viaMarriage) {
    const term = relation && terms[`${relation.up},${relation.down}`];
    if (term) return inflect(to.gender, ...term);
  }

  return isConnected(fromId, toId, byId) ? 'parente por afinidade' : 'sem ligação';
}

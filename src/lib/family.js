export const GENDERS = [
  { value: 'feminino', label: 'Feminino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'outro', label: 'Outro' },
  { value: 'nao_informado', label: 'Não informar' },
];

export const RELATIONS = {
  parent: { action: 'Adicionar pai ou mãe', noun: 'pai ou mãe' },
  sibling: { action: 'Adicionar irmão ou irmã', noun: 'irmão ou irmã' },
  partner: { action: 'Adicionar cônjuge', noun: 'cônjuge' },
  child: { action: 'Adicionar filho ou filha', noun: 'filho ou filha' },
};

export const indexById = (members) => new Map(members.map((member) => [member.id, member]));

const byBirth = (a, b) =>
  (a.birthDate ?? '9999').localeCompare(b.birthDate ?? '9999') || a.name.localeCompare(b.name, 'pt-BR');

/** Parentes próximos de alguém. Irmãos e filhos são deduzidos dos pais gravados. */
export function closeRelatives(person, members) {
  const byId = indexById(members);
  const parentIds = new Set(person.parents.map((parent) => parent.id));
  const pick = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);
  return {
    parents: pick([...parentIds]).sort(byBirth),
    partners: pick(person.partners),
    siblings: members
      .filter((other) => other.id !== person.id && other.parents.some((parent) => parentIds.has(parent.id)))
      .sort(byBirth),
    children: members
      .filter((other) => other.parents.some((parent) => parent.id === person.id))
      .sort(byBirth),
  };
}

/** Quem pode ser o outro pai ou mãe de um novo filho: cônjuges e pais de outros filhos. */
export function possibleCoParents(person, members) {
  const byId = indexById(members);
  const ids = new Set(person.partners);
  for (const child of closeRelatives(person, members).children) {
    child.parents.forEach((parent) => ids.add(parent.id));
  }
  ids.delete(person.id);
  return [...ids].map((id) => byId.get(id)).filter(Boolean);
}

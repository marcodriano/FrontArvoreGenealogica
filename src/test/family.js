/** Família usada nos testes: três gerações, segundo casamento, adoção e afins. */
const person = (id, gender, parents = [], partners = [], type = 'biologica') => ({
  id,
  name: id,
  gender,
  birthDate: null,
  deathDate: null,
  birthPlace: '',
  notes: '',
  parents: parents.map((parent) => ({ id: parent, type })),
  partners,
});

export const FAMILY = [
  person('benedito', 'masculino', [], ['jacira']),
  person('jacira', 'feminino', [], ['benedito']),
  person('olavo', 'masculino', [], ['cecilia']),
  person('cecilia', 'feminino', [], ['olavo']),
  person('lourdes', 'feminino', ['benedito', 'jacira'], ['davi']),
  person('davi', 'masculino', [], ['lourdes']),
  person('antonio', 'masculino', ['benedito', 'jacira'], ['sonia', 'helena']),
  person('sonia', 'feminino', [], ['antonio']),
  person('helena', 'feminino', ['olavo', 'cecilia'], ['antonio']),
  person('raul', 'masculino', ['olavo', 'cecilia']),
  person('taina', 'feminino', ['lourdes', 'davi'], [], 'adotiva'),
  person('renato', 'masculino', ['antonio', 'sonia']),
  person('marina', 'feminino', ['antonio', 'helena'], ['tomas']),
  person('tomas', 'masculino', [], ['marina']),
  person('caio', 'masculino', ['antonio', 'helena']),
  person('clara', 'feminino', ['renato']),
  person('iara', 'feminino', ['marina', 'tomas']),
  person('solto', 'nao_informado'),
];

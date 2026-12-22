/** Recorte da família fictícia, desenhado na tela de entrada. */
const person = (id, name, gender, birthDate, extra = {}) => ({
  id, name, gender, birthDate, deathDate: null, parents: [], partners: [], ...extra,
});
const childOf = (...ids) => ids.map((id) => ({ id, type: 'biologica' }));

export const SAMPLE_FOCUS = 'marina';
export const SAMPLE_FAMILY = [
  person('olavo', 'Olavo Nogueira', 'masculino', '1929', { deathDate: '2003', partners: ['cecilia'] }),
  person('cecilia', 'Cecília Carvalho', 'feminino', '1933', { deathDate: '2019', partners: ['olavo'] }),
  person('antonio', 'Antônio Oliveira', 'masculino', '1953', { partners: ['helena'] }),
  person('helena', 'Helena Nogueira', 'feminino', '1957', { parents: childOf('olavo', 'cecilia'), partners: ['antonio'] }),
  person('raul', 'Raul Nogueira', 'masculino', '1961', { parents: childOf('olavo', 'cecilia') }),
  person('marina', 'Marina Nogueira', 'feminino', '1984', { parents: childOf('antonio', 'helena') }),
  person('caio', 'Caio Nogueira', 'masculino', '1987', { parents: childOf('antonio', 'helena') }),
];

import { formatDate, parseDate } from './dates';

/** Conversão entre os dados da API e os campos do formulário. */
export const toFormValues = (person) => ({
  name: person?.name ?? '',
  gender: person?.gender ?? 'nao_informado',
  birthDate: formatDate(person?.birthDate),
  deathDate: formatDate(person?.deathDate),
  birthPlace: person?.birthPlace ?? '',
  notes: person?.notes ?? '',
});

export const toApiValues = ({ name, gender, birthDate, deathDate, birthPlace, notes }) => ({
  name,
  gender,
  birthDate: parseDate(birthDate),
  deathDate: parseDate(deathDate),
  birthPlace,
  notes,
});

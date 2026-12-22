/**
 * Datas parciais. A API guarda texto AAAA, AAAA-MM ou AAAA-MM-DD; a tela mostra
 * e aceita AAAA, MM/AAAA ou DD/MM/AAAA. Sem objetos Date, não há fuso horário
 * para deslocar o dia.
 */
export function formatDate(value) {
  return value ? value.split('-').reverse().join('/') : '';
}

/** Devolve a data no formato da API, null se vazia ou undefined se inválida. */
export function parseDate(text) {
  const value = text.trim();
  if (!value) return null;
  const match = /^(?:(?:(\d{1,2})\/)?(\d{1,2})\/)?(\d{4})$/.exec(value);
  if (!match) return undefined;

  const [, day, month, year] = match;
  if (Number(year) < 1000) return undefined;
  const parts = [year, month, day].filter(Boolean).map((part) => part.padStart(2, '0'));

  const full = `${year}-${(month ?? '1').padStart(2, '0')}-${(day ?? '1').padStart(2, '0')}`;
  const date = new Date(`${full}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(full)) return undefined;
  return parts.join('-');
}

const year = (value) => value?.slice(0, 4);

export function lifespan({ birthDate, deathDate }) {
  if (birthDate && deathDate) return `${year(birthDate)}–${year(deathDate)}`;
  if (deathDate) return `faleceu em ${year(deathDate)}`;
  return year(birthDate) ?? '';
}

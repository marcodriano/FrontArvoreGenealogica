import { parseDate } from '../lib/dates';
import { GENDERS } from '../lib/family';
import Field from './Field';

const validDate = (value) => parseDate(value) !== undefined || 'Use 1950, 06/1950 ou 13/06/1950';
const DATE_HINT = 'Dia, mês e ano, ou só o que souber';

export default function PersonFields({ register, errors, open = false }) {
  return (
    <>
      <Field label="Nome" error={errors.name?.message}>
        <input
          autoComplete="off"
          maxLength={120}
          {...register('name', { validate: (value) => value.trim() !== '' || 'Escreva o nome' })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Gênero">
          <select {...register('gender')}>
            {GENDERS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <Field label="Nascimento" hint={DATE_HINT} error={errors.birthDate?.message}>
          <input autoComplete="off" {...register('birthDate', { validate: validDate })} />
        </Field>
      </div>
      <details open={open || Boolean(errors.deathDate)}>
        <summary className="min-h-8 font-semibold text-jenipapo">Mais detalhes</summary>
        <div className="mt-3 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Local de nascimento">
              <input autoComplete="off" maxLength={120} {...register('birthPlace')} />
            </Field>
            <Field label="Falecimento" hint="Deixe vazio se não souber" error={errors.deathDate?.message}>
              <input autoComplete="off" {...register('deathDate', { validate: validDate })} />
            </Field>
          </div>
          <Field label="Anotações">
            <textarea rows={3} maxLength={2000} {...register('notes')} />
          </Field>
        </div>
      </details>
    </>
  );
}

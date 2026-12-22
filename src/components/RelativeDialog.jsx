import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { RELATIONS, closeRelatives, possibleCoParents } from '../lib/family';
import { toApiValues, toFormValues } from '../lib/personForm';
import { errorMessage } from '../services/api';
import Dialog from './Dialog';
import Field, { FormError } from './Field';
import PersonFields from './PersonFields';

const byName = (a, b) => a.name.localeCompare(b.name, 'pt-BR');

/** Adiciona um parente a `person`: alguém novo ou alguém que já está na árvore. */
export default function RelativeDialog({ person, relation, members, onCreate, onLink, onClose }) {
  const [mode, setMode] = useState('new');
  const [failure, setFailure] = useState('');
  const coParents = relation === 'child' ? possibleCoParents(person, members) : [];
  const parents = closeRelatives(person, members).parents;
  const others = members.filter((member) => member.id !== person.id).sort(byName);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    shouldUnregister: false,
    defaultValues: {
      ...toFormValues(),
      targetId: '',
      type: 'biologica',
      otherParentId: coParents[0]?.id ?? '',
      parentIds: parents.map((parent) => parent.id),
    },
  });

  const { action, noun } = RELATIONS[relation];
  const isOrphanSibling = relation === 'sibling' && parents.length === 0;

  const submit = async (values) => {
    setFailure('');
    const link = { relation };
    if (relation === 'parent' || relation === 'child') link.type = values.type;
    if (relation === 'child' && values.otherParentId) link.otherParentId = values.otherParentId;
    if (relation === 'sibling') link.parentIds = [values.parentIds].flat().filter(Boolean);
    try {
      if (mode === 'new') await onCreate({ ...toApiValues(values), link: { ...link, memberId: person.id } });
      else await onLink(person.id, { ...link, targetId: values.targetId });
    } catch (error) {
      setFailure(errorMessage(error));
    }
  };

  if (isOrphanSibling) {
    return (
      <Dialog title={action} onClose={onClose}>
        <p>
          Irmãos se ligam pelos pais. Adicione primeiro o pai ou a mãe de {person.name}, mesmo que só saiba o primeiro nome.
        </p>
      </Dialog>
    );
  }

  return (
    <Dialog title={`${action} de ${person.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-4">
        {others.length > 0 && (
          <fieldset className="grid grid-cols-2 rounded-md bg-ar p-1">
            <legend className="sr-only">Quem você quer adicionar?</legend>
            {[['new', 'Pessoa nova'], ['existing', 'Já está na árvore']].map(([value, label]) => (
              <label
                key={value}
                className="grid min-h-10 cursor-pointer place-items-center rounded font-semibold has-checked:bg-white has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-jenipapo"
              >
                <input type="radio" name="mode" className="sr-only" checked={mode === value} onChange={() => setMode(value)} />
                {label}
              </label>
            ))}
          </fieldset>
        )}

        {mode === 'new' ? (
          <PersonFields register={register} errors={errors} />
        ) : (
          <Field label={`Quem é ${noun} de ${person.name}?`} error={errors.targetId?.message}>
            <select {...register('targetId', { validate: (value) => mode === 'new' || value !== '' || 'Escolha uma pessoa' })}>
              <option value="">Escolha uma pessoa</option>
              {others.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}{member.birthDate ? ` (${member.birthDate.slice(0, 4)})` : ''}
                </option>
              ))}
            </select>
          </Field>
        )}

        {relation === 'child' && (
          <Field label="Outro pai ou mãe" hint={coParents.length === 0 ? 'Para escolher alguém aqui, adicione antes um cônjuge' : undefined}>
            <select {...register('otherParentId')}>
              {coParents.map((parent) => <option key={parent.id} value={parent.id}>{parent.name}</option>)}
              <option value="">Não informar</option>
            </select>
          </Field>
        )}

        {(relation === 'parent' || relation === 'child') && (
          <Field label="Vínculo">
            <select {...register('type')}>
              <option value="biologica">Biológico</option>
              <option value="adotiva">Por adoção</option>
            </select>
          </Field>
        )}

        {relation === 'sibling' && parents.length > 1 && (
          <fieldset>
            <legend className="mb-1 font-semibold">Pais em comum</legend>
            {parents.map((parent) => (
              <label key={parent.id} className="flex min-h-9 items-center gap-2">
                <input
                  type="checkbox"
                  value={parent.id}
                  className="size-5 accent-mata"
                  {...register('parentIds', { validate: (value) => [value].flat().filter(Boolean).length > 0 || 'Marque ao menos um' })}
                />
                {parent.name}
              </label>
            ))}
            <p className={`text-sm ${errors.parentIds ? 'text-urucum' : 'text-musgo'}`}>
              {errors.parentIds?.message ?? 'Desmarque um deles para meio-irmão ou meia-irmã'}
            </p>
          </fieldset>
        )}

        <FormError message={failure} />
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Adicionando…' : 'Adicionar'}
        </button>
      </form>
    </Dialog>
  );
}

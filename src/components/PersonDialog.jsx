import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toApiValues, toFormValues } from '../lib/personForm';
import { errorMessage } from '../services/api';
import Dialog from './Dialog';
import { FormError } from './Field';
import PersonFields from './PersonFields';

/** Cria uma pessoa sem vínculos ou edita uma existente. */
export default function PersonDialog({ title, person, onSave, onClose }) {
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: toFormValues(person),
  });

  const submit = async (values) => {
    setFailure('');
    try {
      await onSave(toApiValues(values));
    } catch (error) {
      setFailure(errorMessage(error));
    }
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-4">
        <PersonFields register={register} errors={errors} open={Boolean(person)} />
        <FormError message={failure} />
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : 'Salvar'}
        </button>
      </form>
    </Dialog>
  );
}

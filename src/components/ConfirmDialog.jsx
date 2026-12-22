import { useState } from 'react';
import { errorMessage } from '../services/api';
import Dialog from './Dialog';
import Field, { FormError } from './Field';

/** Confirma uma ação sem volta. Com `askPassword`, pede também a senha da conta. */
export default function ConfirmDialog({ title, children, action, askPassword = false, onConfirm, onClose }) {
  const [password, setPassword] = useState('');
  const [failure, setFailure] = useState('');
  const [pending, setPending] = useState(false);

  const confirm = async (event) => {
    event.preventDefault();
    setPending(true);
    setFailure('');
    try {
      await onConfirm(password);
    } catch (error) {
      setFailure(errorMessage(error));
      setPending(false);
    }
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={confirm} className="grid gap-4">
        <p>{children}</p>
        {askPassword && (
          <Field label="Sua senha">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
        )}
        <FormError message={failure} />
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="button-quiet" onClick={onClose}>Cancelar</button>
          <button type="submit" className="button-danger" disabled={pending}>{action}</button>
        </div>
      </form>
    </Dialog>
  );
}

import { cloneElement, useId } from 'react';

/** Rótulo, ajuda e erro ligados ao campo para leitores de tela. */
export default function Field({ label, hint, error, children }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {cloneElement(children, {
        id,
        className: 'field',
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={`mt-1 text-sm ${error ? 'text-urucum' : 'text-musgo'}`}>{note}</p>
      )}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return <p role="alert" className="rounded-md bg-urucum/10 px-3 py-2 text-urucum">{message}</p>;
}

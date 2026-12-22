import { useEffect, useId, useRef } from 'react';
import { FaTimes } from 'react-icons/fa';

/** Usa o <dialog> do navegador, que já prende o foco e fecha com Esc. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(30rem,calc(100vw-1.5rem))] rounded-lg bg-white p-5 text-mata shadow-2xl sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-2xl leading-tight">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="-m-2 grid size-11 shrink-0 place-items-center rounded-md hover:bg-ar">
          <FaTimes aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}

import { FaPen, FaPlus, FaTimes, FaTrash, FaUnlink } from 'react-icons/fa';
import { formatDate } from '../lib/dates';
import { RELATIONS, closeRelatives } from '../lib/family';

const GROUPS = [
  { key: 'parents', title: 'Pais', relation: 'parent', direct: true },
  { key: 'siblings', title: 'Irmãos', relation: 'sibling', direct: false },
  { key: 'partners', title: 'Cônjuges', relation: 'partner', direct: true },
  { key: 'children', title: 'Filhos', relation: 'child', direct: true },
];

export default function PersonPanel({
  person, members, label, isFocus, onAdd, onSelect, onEdit, onDelete, onUnlink, onFocus, onClose,
}) {
  const relatives = closeRelatives(person, members);
  const facts = [
    ['Nascimento', [formatDate(person.birthDate), person.birthPlace].filter(Boolean).join(', ')],
    ['Falecimento', formatDate(person.deathDate)],
  ].filter(([, value]) => value);

  return (
    <aside
      aria-label={`Detalhes de ${person.name}`}
      className="absolute inset-x-0 bottom-0 z-20 max-h-[55%] overflow-y-auto border-t border-mata/15 bg-white p-5 shadow-[0_-8px_30px_rgb(18_55_42/0.15)] md:static md:max-h-none md:w-88 md:shrink-0 md:border-l md:border-t-0 md:shadow-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-tight">{person.name}</h2>
          <p className="text-musgo first-letter:uppercase">{label}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar detalhes" className="-m-2 grid size-11 shrink-0 place-items-center rounded-md hover:bg-ar">
          <FaTimes aria-hidden />
        </button>
      </div>

      {facts.length > 0 && (
        <dl className="mt-4 grid gap-2">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="text-sm text-musgo">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {person.notes && <p className="mt-3 whitespace-pre-line break-words">{person.notes}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="button-quiet" onClick={onEdit}><FaPen aria-hidden /> Editar</button>
        <button type="button" className="button-quiet text-urucum" onClick={onDelete}><FaTrash aria-hidden /> Excluir</button>
        {!isFocus && (
          <button type="button" className="button-quiet" onClick={onFocus}>
            <span aria-hidden className="leaf size-4 bg-ipe" /> Tornar pessoa central
          </button>
        )}
      </div>

      {GROUPS.map(({ key, title, relation, direct }) => (
        <section key={key} className="mt-5 border-t border-mata/15 pt-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg">{title}</h3>
            <button
              type="button"
              onClick={() => onAdd(person.id, relation)}
              aria-label={RELATIONS[relation].action}
              className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold text-jenipapo hover:underline"
            >
              <FaPlus aria-hidden className="text-xs" /> Adicionar
            </button>
          </div>
          <ul>
            {relatives[key].map((relative) => (
              <li key={relative.id} className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => onSelect(relative.id)} className="min-h-10 grow py-1 text-left hover:underline">
                  {relative.name}
                </button>
                {direct && (
                  <button
                    type="button"
                    onClick={() => onUnlink(relative)}
                    title="Desfazer vínculo"
                    aria-label={`Desfazer vínculo com ${relative.name}`}
                    className="grid size-10 shrink-0 place-items-center rounded-md text-musgo hover:bg-ar hover:text-urucum"
                  >
                    <FaUnlink aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}

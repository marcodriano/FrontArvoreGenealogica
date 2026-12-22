import { formatDate } from '../lib/dates';

/** As mesmas pessoas em ordem alfabética, para quem prefere (ou precisa de) texto. */
export default function PeopleList({ members, labels, selectedId, onSelect }) {
  const sorted = [...members].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  if (sorted.length === 0) return <p className="p-6">Ninguém com esse nome na árvore.</p>;

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <table className="w-full max-w-3xl border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-mata">
            <th scope="col" className="py-2 pr-4">Nome</th>
            <th scope="col" className="py-2 pr-4">Parentesco</th>
            <th scope="col" className="hidden py-2 pr-4 sm:table-cell">Nascimento</th>
            <th scope="col" className="hidden py-2 sm:table-cell">Falecimento</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((member) => (
            <tr key={member.id} className={`border-b border-mata/15 ${member.id === selectedId ? 'bg-folha' : ''}`}>
              <td className="pr-4">
                <button type="button" onClick={() => onSelect(member.id)} className="min-h-11 py-2 text-left font-semibold hover:underline">
                  {member.name}
                </button>
              </td>
              <td className="py-2 pr-4">{labels.get(member.id)}</td>
              <td className="hidden py-2 pr-4 tabular-nums sm:table-cell">{formatDate(member.birthDate)}</td>
              <td className="hidden py-2 tabular-nums sm:table-cell">{formatDate(member.deathDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

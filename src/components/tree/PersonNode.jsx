import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { FaPlus } from 'react-icons/fa';
import { lifespan } from '../../lib/dates';
import { RELATIONS } from '../../lib/family';
import { NODE_HEIGHT, NODE_WIDTH } from '../../lib/layout';

// O botão fica do lado em que o parente vai aparecer.
const ADD_POSITIONS = {
  parent: 'left-1/2 top-0',
  sibling: '-left-3 top-1/2',
  partner: 'left-[calc(100%+0.75rem)] top-1/2',
  child: 'left-1/2 top-full',
};

function leafColor({ isFocus, deathDate }) {
  if (isFocus) return 'bg-ipe border-ipe';
  if (deathDate) return 'bg-white border-musgo/50';
  return 'bg-folha border-folha';
}

function PersonNode({ data }) {
  const { person, label, isFocus, isSelected, isDimmed, onAdd } = data;
  return (
    <div style={{ width: NODE_WIDTH, height: NODE_HEIGHT }} className="relative">
      <div
        className={`leaf flex h-full flex-col justify-center border-2 px-4 leading-tight transition-opacity ${leafColor({ ...person, isFocus })} ${
          isSelected ? 'outline-3 outline-offset-2 outline-mata' : ''
        } ${isDimmed ? 'opacity-35' : ''}`}
      >
        <strong className="line-clamp-2 font-display text-[15px] font-semibold leading-[1.15]">{person.name}</strong>
        <span className="mt-0.5 truncate text-[13px]">{label}</span>
        <span className="text-[13px] tabular-nums">{lifespan(person)}</span>
      </div>

      {isSelected && onAdd && Object.entries(ADD_POSITIONS).map(([relation, position]) => (
        <button
          key={relation}
          type="button"
          title={RELATIONS[relation].action}
          aria-label={`${RELATIONS[relation].action} de ${person.name}`}
          onClick={(event) => {
            event.stopPropagation();
            onAdd(person.id, relation);
          }}
          className={`nodrag nopan absolute z-10 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ar bg-mata text-xs text-white hover:bg-jenipapo ${position}`}
        >
          <FaPlus aria-hidden />
        </button>
      ))}

      {/* O React Flow exige pontos de conexão; os galhos usam caminhos calculados em layout.js. */}
      <Handle type="target" position={Position.Top} isConnectable={false} className="invisible" />
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="invisible" />
    </div>
  );
}

export default memo(PersonNode);

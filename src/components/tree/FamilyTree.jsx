import { useEffect, useMemo, useRef } from 'react';
import { Controls, Panel, ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react';
import { useSize } from '../../hooks/useSize';
import { indexById } from '../../lib/family';
import { kinship } from '../../lib/kinship';
import { NODE_HEIGHT, NODE_WIDTH, layoutFamily } from '../../lib/layout';
import BranchEdge from './BranchEdge';
import PersonNode from './PersonNode';

const nodeTypes = { person: PersonNode };
const edgeTypes = { branch: BranchEdge };
const LABELS = {
  'controls.ariaLabel': 'Controles da árvore',
  'controls.zoomIn.ariaLabel': 'Aproximar',
  'controls.zoomOut.ariaLabel': 'Afastar',
  'controls.fitView.ariaLabel': 'Ver a árvore inteira',
};

const MOBILE = '(max-width: 767px)';
// Em telas pequenas o painel de detalhes cobre a parte de baixo do desenho.
const FREE_HEIGHT_ON_MOBILE = 0.45;

// Abaixo disto os nomes ficam pequenos demais para ler.
const READABLE_ZOOM = 0.8;

/**
 * Leva a câmera até uma pessoa quando ela é escolhida fora do desenho, acaba de
 * ser criada ou ficaria escondida pelo painel de detalhes.
 */
function Camera({ target, selectedId, focusId, nodes, size: { width, height } }) {
  const { setCenter, getViewport } = useReactFlow();
  const started = useRef(false);

  // Depende só do que deve mover a câmera. Reagir a cada redesenho atrapalharia
  // quem está navegando.
  useEffect(() => {
    if (!width) return;
    const isMobile = window.matchMedia(MOBILE).matches;
    const find = (id) => nodes.find((node) => node.id === id);
    const moveTo = (node, zoom, hiddenHeight = 0) => {
      const centerY = node.y + NODE_HEIGHT / 2 + hiddenHeight / 2 / zoom;
      setCenter(node.x + NODE_WIDTH / 2, centerY, { zoom, duration: 400 });
    };

    const selected = find(selectedId);
    if (selected) {
      const freeHeight = isMobile ? height * FREE_HEIGHT_ON_MOBILE : height;
      const { x, y, zoom } = getViewport();
      const left = selected.x * zoom + x;
      const top = selected.y * zoom + y;
      const fits = left > 0 && top > 0
        && left + NODE_WIDTH * zoom < width && top + NODE_HEIGHT * zoom < freeHeight;
      const wantsCloseUp = isMobile || target?.id === selectedId;
      if (!fits || wantsCloseUp) {
        moveTo(selected, wantsCloseUp ? Math.max(zoom, READABLE_ZOOM) : zoom, height - freeHeight);
      }
    } else if (isMobile && !started.current && find(focusId)) {
      // A árvore inteira não cabe legível no celular: começa pela pessoa central.
      moveTo(find(focusId), READABLE_ZOOM);
    }
    started.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, selectedId, width]);

  return null;
}

function Legend() {
  const items = [
    ['bg-ipe', 'Pessoa central'],
    ['bg-folha', 'Demais pessoas'],
    ['border-2 border-musgo/50 bg-white', 'Falecidas'],
  ];
  return (
    <Panel position="bottom-center" className="flex gap-4 whitespace-nowrap rounded-md bg-white/85 px-3 py-1.5 text-sm max-md:hidden">
      {items.map(([style, label]) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className={`h-3.5 w-5 rounded-[2px_7px_2px_7px] ${style}`} /> {label}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="w-6 border-t-3 border-dashed border-casca" /> Adoção
      </span>
    </Panel>
  );
}

export default function FamilyTree({
  members, focusId, selectedId, target, matches, onSelect, onAdd, interactive = true,
}) {
  const [containerRef, size] = useSize();
  const drawing = useMemo(() => layoutFamily(members), [members]);
  const byId = useMemo(() => indexById(members), [members]);
  const labels = useMemo(
    () => new Map(members.map((member) => [member.id, kinship(focusId, member.id, byId)])),
    [members, focusId, byId],
  );

  const nodes = useMemo(
    () => drawing.nodes.map(({ id, x, y }) => ({
      id,
      type: 'person',
      position: { x, y },
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      zIndex: id === selectedId ? 10 : 1,
      ariaLabel: `${byId.get(id).name}, ${labels.get(id)}`,
      data: {
        person: byId.get(id),
        label: labels.get(id),
        isFocus: id === focusId,
        isSelected: id === selectedId,
        isDimmed: Boolean(matches) && !matches.has(id),
        onAdd,
      },
    })),
    [drawing, byId, labels, focusId, selectedId, matches, onAdd],
  );
  const edges = useMemo(
    () => drawing.branches.map(({ id, source, target: to, path, row, type }) => ({
      id, source, target: to, type: 'branch', focusable: false, data: { path, row, type },
    })),
    [drawing],
  );

  return (
    <div ref={containerRef} className="h-full">
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={(event, node) => onSelect?.(node.id)}
          onPaneClick={() => onSelect?.(null)}
          onKeyDown={(event) => {
            const id = event.target.closest?.('.react-flow__node')?.dataset.id;
            const isNode = event.target.classList?.contains('react-flow__node');
            if (id && isNode && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault();
              onSelect?.(id);
            }
          }}
          fitView
          fitViewOptions={{ padding: '7%', maxZoom: 1 }}
          minZoom={0.1}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={interactive}
          elementsSelectable={interactive}
          panOnDrag={interactive}
          zoomOnScroll={interactive}
          zoomOnPinch={interactive}
          zoomOnDoubleClick={interactive}
          preventScrolling={interactive}
          ariaLabelConfig={LABELS}
        >
          {interactive && (
            <Controls showInteractive={false} position="bottom-left" className="overflow-hidden rounded-md bg-white shadow-md" />
          )}
          {interactive && <Legend />}
          {interactive && (
            <Camera target={target} selectedId={selectedId} focusId={focusId} nodes={drawing.nodes} size={size} />
          )}
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  );
}

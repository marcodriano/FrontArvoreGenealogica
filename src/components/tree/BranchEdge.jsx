import { BaseEdge } from '@xyflow/react';

/** Galho: mais grosso nas gerações antigas, tracejado quando o vínculo é por adoção. */
export default function BranchEdge({ data: { path, row, type } }) {
  return (
    <BaseEdge
      path={path}
      interactionWidth={0}
      style={{
        stroke: 'var(--color-casca)',
        strokeWidth: Math.max(2.5, 7 - row * 1.5),
        strokeLinecap: type === 'adotiva' ? 'butt' : 'round',
        strokeDasharray: type === 'adotiva' ? '9 6' : undefined,
      }}
    />
  );
}

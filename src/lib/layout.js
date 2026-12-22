/**
 * Calcula onde cada pessoa e cada galho ficam no desenho.
 *
 * 1. Casais viram um bloco só, para que fiquem sempre lado a lado.
 * 2. O dagre distribui os blocos em gerações, diminuindo os cruzamentos.
 * 3. Os galhos são traçados do ponto entre os pais até o topo de cada filho.
 *
 * É uma função pura: recebe as pessoas e devolve coordenadas, sem React.
 */
import { Graph, layout as runDagre } from '@dagrejs/dagre';

export const NODE_WIDTH = 176;
export const NODE_HEIGHT = 80;
const COUPLE_GAP = 40;
const FAMILY_GAP = 44;
const GENERATION_GAP = 120;
const CORNER = 14;

const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Agrupa filhos pelo mesmo conjunto de pais e tipo de vínculo. */
function findUnions(members, byId) {
  const unions = new Map();
  const getUnion = (parents, type) => {
    const ids = [...parents].sort();
    const key = `${ids.join('+')}:${type}`;
    if (!unions.has(key)) unions.set(key, { key, parents: ids, type, children: [] });
    return unions.get(key);
  };

  for (const member of members) {
    for (const partner of member.partners) {
      if (byId.has(partner)) getUnion([member.id, partner], 'biologica');
    }
    for (const type of ['biologica', 'adotiva']) {
      const parents = member.parents.filter((parent) => parent.type === type && byId.has(parent.id));
      if (parents.length > 0) getUnion(parents.map((parent) => parent.id), type).children.push(member.id);
    }
  }
  return [...unions.values()];
}

/** Junta em um bloco todos os que estão ligados por casamento ou filhos em comum. */
function findBlocks(members, unions) {
  const mates = new Map(members.map((member) => [member.id, new Set()]));
  for (const { parents: [a, b] } of unions) {
    if (b) {
      mates.get(a).add(b);
      mates.get(b).add(a);
    }
  }

  const blockOf = new Map();
  const blocks = [];
  for (const { id } of members) {
    if (blockOf.has(id)) continue;
    const group = new Set([id]);
    for (const current of group) mates.get(current).forEach((mate) => group.add(mate));

    // Quem tem mais casamentos fica no meio, com os cônjuges distribuídos dos dois lados.
    const center = [...group].reduce((best, other) => (mates.get(other).size > mates.get(best).size ? other : best));
    const placed = new Set([center]);
    const order = [center];
    const placeAround = (person, side) => {
      [...mates.get(person)].filter((mate) => !placed.has(mate)).forEach((mate, index) => {
        placed.add(mate);
        const direction = side ?? (index % 2 === 0 ? 'right' : 'left');
        if (direction === 'right') order.push(mate);
        else order.unshift(mate);
        placeAround(mate, direction);
      });
    };
    placeAround(center);

    const block = { id: `block-${blocks.length}`, order };
    blocks.push(block);
    order.forEach((personId) => blockOf.set(personId, block));
  }
  return { blocks, blockOf };
}

const blockWidth = (block) => block.order.length * (NODE_WIDTH + COUPLE_GAP) - COUPLE_GAP;
const offsetInBlock = (block, index) =>
  -blockWidth(block) / 2 + NODE_WIDTH / 2 + index * (NODE_WIDTH + COUPLE_GAP);

/** Espelha o bloco quando isso aproxima cada pessoa dos próprios pais e filhos. */
function flipIfCloser(block, unions, blockOf) {
  if (block.order.length < 2) return;
  let pull = 0;
  block.order.forEach((id, index) => {
    const offset = offsetInBlock(block, index);
    for (const union of unions) {
      if (union.children.includes(id)) {
        pull += offset * (average(union.parents.map((parent) => blockOf.get(parent).x)) - block.x);
      }
      if (union.parents.includes(id)) {
        union.children.forEach((child) => {
          pull += (offset * (blockOf.get(child).x - block.x)) / union.parents.length;
        });
      }
    }
  });
  if (pull < 0) block.order.reverse();
}

/** Linha por uma sequência de pontos, com cantos arredondados. */
export function roundedPath(points) {
  const clean = points.filter(
    (point, i) => i === 0 || Math.abs(point.x - points[i - 1].x) > 0.5 || Math.abs(point.y - points[i - 1].y) > 0.5,
  );
  if (clean.length < 2) return '';
  let path = `M ${clean[0].x} ${clean[0].y}`;
  for (let i = 1; i < clean.length - 1; i += 1) {
    const [before, corner, after] = [clean[i - 1], clean[i], clean[i + 1]];
    const lengthIn = Math.hypot(corner.x - before.x, corner.y - before.y);
    const lengthOut = Math.hypot(after.x - corner.x, after.y - corner.y);
    const radius = Math.min(CORNER, lengthIn / 2, lengthOut / 2);
    const start = {
      x: corner.x - ((corner.x - before.x) / lengthIn) * radius,
      y: corner.y - ((corner.y - before.y) / lengthIn) * radius,
    };
    const end = {
      x: corner.x + ((after.x - corner.x) / lengthOut) * radius,
      y: corner.y + ((after.y - corner.y) / lengthOut) * radius,
    };
    path += ` L ${start.x} ${start.y} Q ${corner.x} ${corner.y} ${end.x} ${end.y}`;
  }
  const last = clean.at(-1);
  return `${path} L ${last.x} ${last.y}`;
}

/** Dá alturas diferentes a galhos horizontais que se sobreporiam no mesmo intervalo. */
function assignLanes(unions) {
  const byRow = Map.groupBy
    ? Map.groupBy(unions, (union) => union.row)
    : unions.reduce((map, union) => map.set(union.row, [...(map.get(union.row) ?? []), union]), new Map());
  for (const group of byRow.values()) {
    const lanes = [];
    group.sort((a, b) => a.minX - b.minX);
    for (const union of group) {
      let lane = lanes.findIndex((end) => end + CORNER < union.minX);
      if (lane === -1) lane = lanes.length;
      lanes[lane] = union.maxX;
      union.lane = lane;
    }
    group.forEach((union) => {
      union.laneOffset = (union.lane + 1) / (lanes.length + 1);
    });
  }
}

/** Desloca a saída do galho dentro do vão do casal, se assim ele descer reto até um filho. */
function straighten(x, children, position) {
  const shifts = children.map((child) => position.get(child).x - x);
  const shift = shifts.find((candidate) => Math.abs(candidate) <= COUPLE_GAP / 2 - 6);
  return x + (shift ?? 0);
}

export function layoutFamily(members) {
  if (members.length === 0) return { nodes: [], branches: [] };

  const sorted = [...members].sort((a, b) => (a.birthDate ?? '9999').localeCompare(b.birthDate ?? '9999'));
  const byId = new Map(sorted.map((member) => [member.id, member]));
  const unions = findUnions(sorted, byId);
  const { blocks, blockOf } = findBlocks(sorted, unions);

  const graph = new Graph();
  graph.setGraph({ rankdir: 'TB', nodesep: FAMILY_GAP, ranksep: GENERATION_GAP, edgesep: 24 });
  graph.setDefaultEdgeLabel(() => ({}));
  blocks.forEach((block) => graph.setNode(block.id, { width: blockWidth(block), height: NODE_HEIGHT }));
  for (const union of unions) {
    for (const parent of union.parents) {
      for (const child of union.children) {
        const [from, to] = [blockOf.get(parent).id, blockOf.get(child).id];
        if (from !== to) graph.setEdge(from, to);
      }
    }
  }
  runDagre(graph);

  blocks.forEach((block) => Object.assign(block, { x: graph.node(block.id).x, y: graph.node(block.id).y }));
  blocks.forEach((block) => flipIfCloser(block, unions, blockOf));

  const rows = [...new Set(blocks.map((block) => Math.round(block.y)))].sort((a, b) => a - b);
  const position = new Map();
  for (const block of blocks) {
    block.row = rows.indexOf(Math.round(block.y));
    block.order.forEach((id, index) => {
      position.set(id, { x: block.x + offsetInBlock(block, index), y: block.y, row: block.row });
    });
  }

  const nodes = sorted.map(({ id }) => {
    const { x, y, row } = position.get(id);
    return { id, x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2, row };
  });

  // Ponto de onde saem os filhos de cada união.
  for (const union of unions) {
    const [a, b] = union.parents.map((id) => position.get(id)).sort((p, q) => p.x - q.x);
    const block = blockOf.get(union.parents[0]);
    union.row = a.row;
    union.adjacent = !b || Math.abs(b.x - a.x) < NODE_WIDTH + COUPLE_GAP + 1;
    if (!b) union.origin = { x: a.x, y: a.y + NODE_HEIGHT / 2 };
    else if (union.adjacent) union.origin = { x: straighten((a.x + b.x) / 2, union.children, position), y: a.y };
    else union.origin = { x: b.x > block.x ? b.x - NODE_WIDTH / 2 - COUPLE_GAP / 2 : a.x + NODE_WIDTH / 2 + COUPLE_GAP / 2, y: a.y + NODE_HEIGHT / 2 + 18 };
    union.ends = [a, b];
    const xs = [union.origin.x, ...union.children.map((child) => position.get(child).x)];
    union.minX = Math.min(...xs);
    union.maxX = Math.max(...xs);
  }
  assignLanes(unions.filter((union) => union.children.length > 0));

  const branches = [];
  for (const union of unions) {
    const { origin, ends: [a, b], row } = union;
    if (b) {
      const points = union.adjacent
        ? [{ x: a.x + NODE_WIDTH / 2, y: a.y }, { x: b.x - NODE_WIDTH / 2, y: b.y }]
        : [{ x: a.x, y: a.y + NODE_HEIGHT / 2 }, { x: a.x, y: origin.y }, { x: b.x, y: origin.y }, { x: b.x, y: b.y + NODE_HEIGHT / 2 }];
      branches.push({
        id: `couple:${union.key}`,
        source: union.parents[0],
        target: union.parents[1],
        kind: 'couple',
        type: 'biologica',
        row,
        path: roundedPath(points),
      });
    }

    const gapTop = a.y + NODE_HEIGHT / 2 + (union.adjacent ? 0 : 18);
    const busY = gapTop + (a.y + NODE_HEIGHT / 2 + GENERATION_GAP - gapTop) * union.laneOffset;
    for (const childId of union.children) {
      const child = position.get(childId);
      const childTop = { x: child.x, y: child.y - NODE_HEIGHT / 2 };
      const points = [origin, { x: origin.x, y: busY }];

      // Quando o filho está mais de uma geração abaixo, segue o corredor livre indicado pelo dagre.
      let previousX = origin.x;
      let currentY = busY;
      const route = graph.edge(blockOf.get(union.parents[0]).id, blockOf.get(childId).id)?.points ?? [];
      for (let between = row + 1; between < child.row; between += 1) {
        const nearest = route.reduce(
          (best, point) => (!best || Math.abs(point.y - rows[between]) < Math.abs(best.y - rows[between]) ? point : best),
          null,
        );
        previousX = nearest?.x ?? previousX;
        points.push({ x: previousX, y: currentY });
        currentY = rows[between] + NODE_HEIGHT / 2 + GENERATION_GAP * union.laneOffset;
        points.push({ x: previousX, y: currentY });
      }
      points.push({ x: child.x, y: currentY }, childTop);

      branches.push({
        id: `child:${union.key}:${childId}`,
        source: union.parents[0],
        target: childId,
        kind: 'child',
        type: union.type,
        row,
        path: roundedPath(points),
      });
    }
  }

  return { nodes, branches };
}

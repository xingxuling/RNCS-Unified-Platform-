// Self-contained so Reality Build can embed the same planner in offline targets.
export function searchNavigationGrid(grid, start, end, {allowDiagonal = grid.allow_diagonal, maxVisited = 200_000} = {}) {
  const {width, height, walkable, costs} = grid;
  const index = (x, y) => y * width + x;
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  const cardinal = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10]];
  const directions = allowDiagonal
    ? [...cardinal, [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]]
    : cardinal;

  function nearest(point) {
    if (inside(point.x, point.y) && walkable[index(point.x, point.y)]) return point;
    const queue = [point];
    const seen = new Set();
    if (inside(point.x, point.y)) seen.add(index(point.x, point.y));
    for (let head = 0; head < queue.length; head += 1) {
      const current = queue[head];
      for (const [dx, dy] of cardinal) {
        const x = current.x + dx, y = current.y + dy;
        if (!inside(x, y)) continue;
        const id = index(x, y);
        if (seen.has(id)) continue;
        if (walkable[id]) return {x, y};
        seen.add(id);
        queue.push({x, y});
      }
    }
    return null;
  }

  const source = nearest(start), goal = nearest(end);
  const result = (status, s, g, cells, cost, visited) => ({
    status, start:s, end:g, cells, cost, visited, navigation_root:grid.navigation_root,
  });
  if (!source || !goal) return result('unreachable', start, end, [], 0, 0);

  // The lower bound uses the lightest traversable tile and the same steps as the search.
  let minCost = Infinity;
  for (let id = 0; id < walkable.length && minCost > 1; id += 1) {
    if (walkable[id]) minCost = Math.min(minCost, costs[id]);
  }
  function estimate(x, y) {
    const dx = Math.abs(goal.x - x), dy = Math.abs(goal.y - y);
    const diagonal = allowDiagonal ? Math.min(dx, dy) : 0;
    return (10 * (dx + dy) - 6 * diagonal) * minCost;
  }

  const queue = [];
  const compare = (a, b) => a.f - b.f || a.h - b.h || a.y - b.y || a.x - b.x;
  function push(item) {
    let slot = queue.length;
    queue.push(item);
    while (slot > 0) {
      const parent = Math.floor((slot - 1) / 2);
      if (compare(queue[parent], item) <= 0) break;
      queue[slot] = queue[parent];
      slot = parent;
    }
    queue[slot] = item;
  }
  function pop() {
    const first = queue[0], tail = queue.pop();
    if (!queue.length) return first;
    let slot = 0;
    while (2 * slot + 1 < queue.length) {
      let child = 2 * slot + 1;
      if (child + 1 < queue.length && compare(queue[child + 1], queue[child]) < 0) child += 1;
      if (compare(tail, queue[child]) <= 0) break;
      queue[slot] = queue[child];
      slot = child;
    }
    queue[slot] = tail;
    return first;
  }

  const startId = index(source.x, source.y), goalId = index(goal.x, goal.y);
  const best = new Map([[startId, 0]]), previous = new Map();
  const firstEstimate = estimate(source.x, source.y);
  push({...source, id:startId, g:0, h:firstEstimate, f:firstEstimate});
  let visited = 0;
  while (queue.length && visited < maxVisited) {
    const current = pop();
    if (current.g !== best.get(current.id)) continue;
    visited += 1;
    if (current.id === goalId) {
      const cells = [];
      for (let id = goalId; id !== undefined; id = previous.get(id)) {
        cells.push({x:id % width, y:Math.floor(id / width)});
      }
      return result('ok', source, goal, cells.reverse(), current.g, visited);
    }
    for (const [dx, dy, movementCost] of directions) {
      const x = current.x + dx, y = current.y + dy;
      if (!inside(x, y)) continue;
      const id = index(x, y);
      if (!walkable[id] || (dx && dy && (!walkable[index(x, current.y)] || !walkable[index(current.x, y)]))) continue;
      const g = current.g + movementCost * costs[id];
      if (g >= (best.get(id) ?? Infinity)) continue;
      best.set(id, g);
      previous.set(id, current.id);
      const h = estimate(x, y);
      push({x, y, id, g, h, f:g + h});
    }
  }
  return result('unreachable', source, goal, [], 0, visited);
}

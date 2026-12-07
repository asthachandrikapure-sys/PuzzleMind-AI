function solve(kind, walls, start, goal, width, height) {
  const frontier = [start], parent = new Map(), distance = new Map([[start, 0]]);
  const closed = new Set(), visited = [];
  const estimate = n => Math.abs(n % width - goal % width) + Math.abs(Math.floor(n / width) - Math.floor(goal / width));
  while (frontier.length) {
    if (kind === 'A*') frontier.sort((a,b) => distance.get(a) + estimate(a) - distance.get(b) - estimate(b) || estimate(a) - estimate(b));
    const cell = kind === 'DFS' ? frontier.pop() : frontier.shift();
    if (closed.has(cell)) continue;
    visited.push(cell);
    closed.add(cell);
    if (cell === goal) {
      const path = [cell];
      while (path[0] !== start) path.unshift(parent.get(path[0]));
      return {visited, path};
    }
    const x = cell % width, y = Math.floor(cell / width);
    for (const [dx,dy] of [[1,0],[0,-1],[-1,0],[0,1]]) {
      const nx = x + dx, ny = y + dy, next = ny * width + nx;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height || walls.has(next) || closed.has(next)) continue;
      const cost = distance.get(cell) + 1;
      if (distance.has(next) && (kind !== 'A*' || cost >= distance.get(next))) continue;
      distance.set(next, cost);
      parent.set(next, cell);
      frontier.push(next);
    }
  }
  return {visited, path: []};
}

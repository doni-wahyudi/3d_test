export interface GridPoint {
  x: number;
  y: number;
}

/**
 * Lightweight 4/8-directional A* pathfinder on an integer tile grid
 * so Raka smoothly walks along sidewalks and around buildings.
 */
export function findGridPath(
  startGx: number,
  startGy: number,
  goalGx: number,
  goalGy: number,
  width: number,
  height: number,
  isBlocked: (tx: number, ty: number) => boolean
): GridPoint[] {
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max - 1, Math.floor(v)));
  const sx = clamp(startGx, width);
  const sy = clamp(startGy, height);
  let gx = clamp(goalGx, width);
  let gy = clamp(goalGy, height);

  // If goal tile is blocked, find closest walkable neighbor
  if (isBlocked(gx, gy)) {
    let best: GridPoint | null = null;
    let bestDist = Infinity;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !isBlocked(nx, ny)) {
          const d = Math.hypot(nx - goalGx, ny - goalGy);
          if (d < bestDist) {
            bestDist = d;
            best = { x: nx, y: ny };
          }
        }
      }
    }
    if (!best) return [];
    gx = best.x;
    gy = best.y;
  }

  if (sx === gx && sy === gy) {
    return [{ x: gx + 0.5, y: gy + 0.5 }];
  }

  const key = (x: number, y: number) => `${x},${y}`;
  const open: Array<{ x: number; y: number; g: number; f: number }> = [
    { x: sx, y: sy, g: 0, f: Math.hypot(gx - sx, gy - sy) },
  ];
  const cameFrom = new Map<string, GridPoint>();
  const gScore = new Map<string, number>([[key(sx, sy), 0]]);
  const closed = new Set<string>();

  const dirs = [
    { dx: 1, dy: 0, cost: 1 },
    { dx: -1, dy: 0, cost: 1 },
    { dx: 0, dy: 1, cost: 1 },
    { dx: 0, dy: -1, cost: 1 },
    { dx: 1, dy: 1, cost: 1.414 },
    { dx: -1, dy: 1, cost: 1.414 },
    { dx: 1, dy: -1, cost: 1.414 },
    { dx: -1, dy: -1, cost: 1.414 },
  ];

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const curr = open.splice(bestIdx, 1)[0];
    const cKey = key(curr.x, curr.y);
    if (closed.has(cKey)) continue;
    closed.add(cKey);

    if (curr.x === gx && curr.y === gy) {
      const path: GridPoint[] = [];
      let trace: GridPoint | undefined = { x: gx, y: gy };
      while (trace && !(trace.x === sx && trace.y === sy)) {
        path.push({ x: trace.x + 0.5, y: trace.y + 0.5 });
        trace = cameFrom.get(key(trace.x, trace.y));
      }
      path.reverse();
      return path;
    }

    for (const d of dirs) {
      const nx = curr.x + d.dx;
      const ny = curr.y + d.dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      if (isBlocked(nx, ny)) continue;
      // Prevent corner cutting across diagonal blocked walls
      if (d.dx !== 0 && d.dy !== 0) {
        if (isBlocked(curr.x + d.dx, curr.y) || isBlocked(curr.x, curr.y + d.dy)) continue;
      }

      const nKey = key(nx, ny);
      if (closed.has(nKey)) continue;
      const tentativeG = curr.g + d.cost;
      const prevG = gScore.get(nKey);
      if (prevG === undefined || tentativeG < prevG) {
        gScore.set(nKey, tentativeG);
        cameFrom.set(nKey, { x: curr.x, y: curr.y });
        open.push({
          x: nx,
          y: ny,
          g: tentativeG,
          f: tentativeG + Math.hypot(gx - nx, gy - ny),
        });
      }
    }
  }

  return [];
}

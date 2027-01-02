import type { GameState, TimeBlock } from '../types/game';
import {
  TOWN_DECORS,
  TOWN_H,
  TOWN_LANDMARKS,
  TOWN_STATIC_NPCS,
  TOWN_W,
  TOWN_WALKERS,
  type TownDecorProp,
  type TownLandmark,
  type TownStaticNpc,
} from '../packs/jp/townMap';
import { gridToScreen, type IsoOrigin } from './isoMath';
import { drawProtagonist, type PlayerVisual } from './roomRenderer';
import type { GridPoint } from './pathfinding';
import { SAKURA_CATS } from '../packs/jp/cozyLife';

const INK = '#4a2e20';

function getTownPalette(block: TimeBlock, isRaining: boolean) {
  switch (block) {
    case 'pagi':
      return {
        skyTop: isRaining ? '#98a6b0' : '#f1d4ae',
        skyBottom: isRaining ? '#7f8e98' : '#dca97c',
        grass: isRaining ? '#7b9972' : '#96b880',
        sidewalk: isRaining ? '#cfc3b0' : '#ead9be',
        asphalt: isRaining ? '#596068' : '#6f7378',
        water: isRaining ? '#5d8399' : '#73b2cc',
        windowGlow: 'rgba(255, 240, 195, 0.52)',
        wash: isRaining ? 'rgba(65, 86, 114, 0.16)' : 'rgba(255, 224, 165, 0.06)',
        lampsOn: false,
        isNight: false,
      };
    case 'siang':
      return {
        skyTop: isRaining ? '#8e9ea8' : '#cde2df',
        skyBottom: isRaining ? '#758590' : '#dfbf96',
        grass: isRaining ? '#78966f' : '#92ba78',
        sidewalk: isRaining ? '#cbbda8' : '#eedec5',
        asphalt: isRaining ? '#555c64' : '#73787d',
        water: isRaining ? '#577d94' : '#6ab5d4',
        windowGlow: 'rgba(235, 248, 255, 0.5)',
        wash: isRaining ? 'rgba(60, 82, 112, 0.18)' : 'rgba(255, 255, 240, 0.02)',
        lampsOn: false,
        isNight: false,
      };
    case 'sore':
      return {
        skyTop: isRaining ? '#7d7378' : '#d88c6c',
        skyBottom: isRaining ? '#625960' : '#b8725a',
        grass: isRaining ? '#6a8262' : '#859c64',
        sidewalk: isRaining ? '#bca996' : '#e0bfa0',
        asphalt: isRaining ? '#4d5058' : '#635f64',
        water: isRaining ? '#4d6578' : '#7d8fa3',
        windowGlow: 'rgba(255, 208, 112, 0.88)',
        wash: isRaining ? 'rgba(64, 62, 86, 0.22)' : 'rgba(238, 116, 62, 0.16)',
        lampsOn: true,
        isNight: false,
      };
    case 'malam':
      return {
        skyTop: '#232e47',
        skyBottom: '#35394f',
        grass: '#4c6650',
        sidewalk: '#a69888',
        asphalt: '#3e424c',
        water: '#2b4563',
        windowGlow: 'rgba(255, 214, 116, 0.96)',
        wash: 'rgba(20, 28, 56, 0.34)',
        lampsOn: true,
        isNight: true,
      };
  }
}

export function getTownIsoOrigin(canvasW: number, canvasH: number, camGx: number, camGy: number): IsoOrigin {
  const minDim = Math.min(canvasW, canvasH);
  const tileW = Math.max(52, Math.min(72, minDim / 9.2));
  const tileH = tileW * 0.5;
  const originX = canvasW * 0.5 - (camGx - camGy) * (tileW * 0.5);
  const originY = canvasH * 0.54 - (camGx + camGy) * (tileH * 0.5);
  return { originX, originY, tileW, tileH };
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  fill: string | CanvasGradient,
  stroke = INK,
  lineWidth = 2
): void {
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  gx: number,
  gy: number,
  w: number,
  d: number,
  hPx: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  lineWidth = 2
): void {
  const p0 = gridToScreen(gx, gy, iso);
  const p1 = gridToScreen(gx + w, gy, iso);
  const p2 = gridToScreen(gx + w, gy + d, iso);
  const p3 = gridToScreen(gx, gy + d, iso);

  const t0 = { x: p0.x, y: p0.y - hPx };
  const t1 = { x: p1.x, y: p1.y - hPx };
  const t2 = { x: p2.x, y: p2.y - hPx };
  const t3 = { x: p3.x, y: p3.y - hPx };

  drawPoly(ctx, [t3, t2, p2, p3], leftColor, INK, lineWidth);
  drawPoly(ctx, [t1, t2, p2, p1], rightColor, INK, lineWidth);
  drawPoly(ctx, [t0, t1, t2, t3], topColor, INK, lineWidth);
}

/**
 * Draws crisp multi-story isometric window rows and horizontal floor divider bands
 * on both visible faces (front SW face gy+d, and right SE face gx+w) of a building.
 */
function drawMultiStoryFacade(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  gx: number,
  gy: number,
  w: number,
  d: number,
  totalH: number,
  floors: number,
  startFloor: number, // 0 = include ground floor, 1 = start from 2nd floor
  frontCols: number,
  sideCols: number,
  windowFill: string,
  bandColor: string,
  altWindowFill?: string
): void {
  const floorH = totalH / floors;
  const p2 = gridToScreen(gx + w, gy + d, iso);
  const p3 = gridToScreen(gx, gy + d, iso);
  const p1 = gridToScreen(gx + w, gy, iso);

  // Horizontal floor divider lines across both faces
  ctx.save();
  ctx.strokeStyle = bandColor;
  ctx.lineWidth = 1.6;
  for (let f = 1; f < floors; f++) {
    const yOff = f * floorH;
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y - yOff);
    ctx.lineTo(p2.x, p2.y - yOff);
    ctx.lineTo(p1.x, p1.y - yOff);
    ctx.stroke();
  }
  ctx.restore();

  // Front face windows (along x from gx to gx+w at y = gy+d)
  const frontPad = 0.24;
  const frontSpan = Math.max(0.4, w - frontPad * 2);
  const fCell = frontSpan / frontCols;
  const fWinW = fCell * 0.66;

  // Side face windows (along y from gy to gy+d at x = gx+w)
  const sidePad = 0.24;
  const sideSpan = Math.max(0.4, d - sidePad * 2);
  const sCell = sideSpan / sideCols;
  const sWinW = sCell * 0.64;

  for (let f = startFloor; f < floors; f++) {
    const yBot = f * floorH + floorH * 0.24;
    const yTop = f * floorH + floorH * 0.80;

    for (let c = 0; c < frontCols; c++) {
      const wx0 = gx + frontPad + c * fCell + (fCell - fWinW) * 0.5;
      const wx1 = wx0 + fWinW;
      const a = gridToScreen(wx0, gy + d + 0.01, iso);
      const b = gridToScreen(wx1, gy + d + 0.01, iso);
      const fill = altWindowFill && (f + c) % 3 === 1 ? altWindowFill : windowFill;
      drawPoly(
        ctx,
        [
          { x: a.x, y: a.y - yTop },
          { x: b.x, y: b.y - yTop },
          { x: b.x, y: b.y - yBot },
          { x: a.x, y: a.y - yBot },
        ],
        fill,
        INK,
        1.15
      );
    }

    for (let c = 0; c < sideCols; c++) {
      const wy0 = gy + sidePad + c * sCell + (sCell - sWinW) * 0.5;
      const wy1 = wy0 + sWinW;
      const a = gridToScreen(gx + w + 0.01, wy0, iso);
      const b = gridToScreen(gx + w + 0.01, wy1, iso);
      const fill = altWindowFill && (f + c) % 2 === 0 ? altWindowFill : windowFill;
      drawPoly(
        ctx,
        [
          { x: a.x, y: a.y - yTop },
          { x: b.x, y: b.y - yTop },
          { x: b.x, y: b.y - yBot },
          { x: a.x, y: a.y - yBot },
        ],
        fill,
        INK,
        1.15
      );
    }
  }
}

function drawTileQuad(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  gx: number,
  gy: number,
  w: number,
  d: number,
  fill: string,
  stroke = 'transparent',
  lineWidth = 0
): void {
  const p0 = gridToScreen(gx, gy, iso);
  const p1 = gridToScreen(gx + w, gy, iso);
  const p2 = gridToScreen(gx + w, gy + d, iso);
  const p3 = gridToScreen(gx, gy + d, iso);
  drawPoly(ctx, [p0, p1, p2, p3], fill, stroke, lineWidth);
}

export function renderTownScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  player: PlayerVisual,
  camGx: number,
  camGy: number,
  activePath: GridPoint[],
  hoveredLandmarkId: string | null,
  nearLandmarkId: string | null,
  timeSec: number
): void {
  const isRaining = state.weather === 'hujan';
  const pal = getTownPalette(state.timeBlock, isRaining);
  const iso = getTownIsoOrigin(width, height, camGx, camGy);

  // 1. Atmospheric backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, pal.skyTop);
  bg.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Spacious 46x33 City-Block Town Base Slab
  const b0 = gridToScreen(0, 0, iso);
  const b1 = gridToScreen(TOWN_W, 0, iso);
  const b2 = gridToScreen(TOWN_W, TOWN_H, iso);
  const b3 = gridToScreen(0, TOWN_H, iso);
  const slabH = 18;

  drawPoly(ctx, [b3, b2, { x: b2.x, y: b2.y + slabH }, { x: b3.x, y: b3.y + slabH }], '#8e735b', INK, 2.2);
  drawPoly(ctx, [b1, b2, { x: b2.x, y: b2.y + slabH }, { x: b1.x, y: b1.y + slabH }], '#755c47', INK, 2.2);
  drawPoly(ctx, [b0, b1, b2, b3], pal.sidewalk, INK, 2.2);

  // Lush Green Lawns, City Block Parks, Riverside Promenades & Gravel Railbed
  drawTileQuad(ctx, iso, 0, 0, TOWN_W, 1.7, '#b8b0a3'); // Railway gravel ballast along north edge
  drawTileQuad(ctx, iso, 0, TOWN_H - 2.0, TOWN_W, 2.0, pal.grass); // Southern green belt
  drawTileQuad(ctx, iso, 0, 1.7, 1.5, 8.0, pal.grass); // West north border
  drawTileQuad(ctx, iso, 0, 22.8, 1.5, 8.5, pal.grass); // West south border
  drawTileQuad(ctx, iso, 19.6, 1.7, 4.1, 7.1, pal.grass); // West riverside sakura promenade
  drawTileQuad(ctx, iso, 25.4, 1.7, 8.6, 5.2, pal.grass); // Civic plaza lawn around City Hall
  drawTileQuad(ctx, iso, 25.4, 13.0, 8.8, 6.2, pal.grass); // Central Sakura Park Square!
  drawTileQuad(ctx, iso, 42.4, 1.7, 3.6, 7.1, pal.grass); // Northeast business park lawn
  drawTileQuad(ctx, iso, 44.6, 22.8, 1.4, 8.5, pal.grass); // East border lawn

  // 3. Northern Japanese Railway Track (線路) along gy = 0.4..1.15
  drawRailwayTrack(ctx, iso);

  // 4. Sparkling Neighborhood Canal (tx = 24)
  drawTileQuad(ctx, iso, 23.85, 1.6, 1.3, TOWN_H - 1.6, '#9b948b', INK, 1.4);
  drawTileQuad(ctx, iso, 24.02, 1.6, 0.96, TOWN_H - 1.6, pal.water);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 253, 246, 0.56)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 24; i++) {
    const ry = ((i * 1.25 + timeSec * 0.45) % (TOWN_H - 2.4)) + 1.8;
    if ((ry > 8.7 && ry < 13.2) || (ry > 18.7 && ry < 23.2) || (ry > 26.8 && ry < 29.0)) continue;
    const pA = gridToScreen(24.25 + (i % 2) * 0.28, ry, iso);
    const pB = gridToScreen(24.25 + (i % 2) * 0.28, ry + 0.4, iso);
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();
  }
  ctx.restore();

  // 5. FULL RECTANGULAR CITY-BLOCK ROAD NETWORK ("Jalan Kotak & Persimpangan")
  // 2 Full Horizontal Asphalt Boulevards (North Blvd gy=10..12 & South Blvd gy=20..22)
  drawTileQuad(ctx, iso, 0, 10, TOWN_W, 2, pal.asphalt, INK, 1.4);
  drawTileQuad(ctx, iso, 0, 20, TOWN_W, 2, pal.asphalt, INK, 1.4);

  // 4 Vertical Asphalt Streets connecting North Blvd & South Blvd into 3 closed rectangular blocks!
  drawTileQuad(ctx, iso, 1.6, 10.0, 1.4, 12.0, pal.asphalt, 'rgba(74,46,32,0.35)', 1.1); // West Ring St (closes West Block)
  drawTileQuad(ctx, iso, 13.0, 4.6, 1.6, 24.0, pal.asphalt, 'rgba(74,46,32,0.35)', 1.1); // West-Mid 4-Way Avenue
  drawTileQuad(ctx, iso, 34.4, 5.0, 1.6, 23.6, pal.asphalt, 'rgba(74,46,32,0.35)', 1.1); // East-Mid Business 4-Way Avenue
  drawTileQuad(ctx, iso, 43.2, 10.0, 1.4, 12.0, pal.asphalt, 'rgba(74,46,32,0.35)', 1.1); // East Ring St (closes East Block)

  // Subtle stone-paved southern residential lane (gy = 27.0..28.2)
  drawTileQuad(ctx, iso, 2.0, 27.0, 41.5, 1.2, '#dfd0b8', 'rgba(74,46,32,0.22)', 1);

  // Red North Bridge spanning canal across gy = 9..13
  drawTileQuad(ctx, iso, 23.8, 9.0, 1.4, 1.0, '#d8c0a2', INK, 1.5);
  drawTileQuad(ctx, iso, 23.8, 12.0, 1.4, 1.0, '#d8c0a2', INK, 1.5);
  drawTileQuad(ctx, iso, 23.8, 10.0, 1.4, 2.0, pal.asphalt, INK, 1.5);

  // Red South Bridge spanning canal across gy = 19..23
  drawTileQuad(ctx, iso, 23.8, 19.0, 1.4, 1.0, '#d8c0a2', INK, 1.5);
  drawTileQuad(ctx, iso, 23.8, 22.0, 1.4, 1.0, '#d8c0a2', INK, 1.5);
  drawTileQuad(ctx, iso, 23.8, 20.0, 1.4, 2.0, pal.asphalt, INK, 1.5);

  // Far-South Wooden Footbridge across canal at gy = 27.0..28.2
  drawTileQuad(ctx, iso, 23.8, 27.0, 1.4, 1.2, '#c79663', INK, 1.5);

  // Yellow Tactile Paving Strips (Tenji Blocks) along North & South Boulevards
  drawTileQuad(ctx, iso, 0.3, 9.78, TOWN_W - 0.6, 0.16, '#e5bd4b');
  drawTileQuad(ctx, iso, 0.3, 12.06, TOWN_W - 0.6, 0.16, '#e5bd4b');
  drawTileQuad(ctx, iso, 0.3, 19.78, TOWN_W - 0.6, 0.16, '#e5bd4b');
  drawTileQuad(ctx, iso, 0.3, 22.06, TOWN_W - 0.6, 0.16, '#e5bd4b');

  // White dashed center lane markings along BOTH North & South Boulevards
  const crosswalkXs = [4.2, 16.2, 28.0, 38.0, 41.6];
  const verticalCrossXs = [13.0, 34.4];
  [10.94, 20.94].forEach((laneY) => {
    for (let x = 0.5; x < TOWN_W - 0.6; x += 1.45) {
      if (crosswalkXs.some((cx) => x > cx - 0.4 && x < cx + 1.35)) continue;
      if (verticalCrossXs.some((vx) => x > vx - 0.6 && x < vx + 2.0)) continue;
      if (x < 3.4 || x > 42.6) continue;
      drawTileQuad(ctx, iso, x, laneY, 0.78, 0.11, 'rgba(255, 250, 236, 0.78)');
    }
  });

  // White dashed center lane markings along Vertical Streets (West-Mid & East-Mid!)
  [13.75, 35.15].forEach((laneX) => {
    for (let y = 5.4; y < 28.0; y += 1.45) {
      if ((y > 9.1 && y < 12.8) || (y > 19.1 && y < 22.8)) continue;
      drawTileQuad(ctx, iso, laneX, y, 0.11, 0.72, 'rgba(255, 250, 236, 0.72)');
    }
  });

  // Zebra Crosswalks on BOTH North Blvd (gy=10) & South Blvd (gy=20)
  [10.15, 20.15].forEach((baseY) => {
    crosswalkXs.forEach((cx) => {
      for (let s = 0; s < 4; s++) {
        drawTileQuad(ctx, iso, cx, baseY + s * 0.45, 0.96, 0.24, 'rgba(255, 252, 242, 0.9)');
      }
    });
  });

  // Vertical Intersection Zebra Crosswalks (crossing West-Mid & East-Mid streets!)
  [13.15, 34.55].forEach((vx) => {
    [9.15, 12.25, 19.15, 22.25].forEach((vy) => {
      for (let s = 0; s < 3; s++) {
        drawTileQuad(ctx, iso, vx + s * 0.46, vy, 0.24, 0.65, 'rgba(255, 252, 242, 0.88)');
      }
    });
  });

  // Rain puddles when raining
  if (isRaining) {
    [
      { x: 5.5, y: 10.5 },
      { x: 18.6, y: 10.6 },
      { x: 29.0, y: 11.1 },
      { x: 10.4, y: 20.8 },
      { x: 30.4, y: 21.1 },
    ].forEach((pd) => {
      const pt = gridToScreen(pd.x, pd.y, iso);
      ctx.fillStyle = 'rgba(170, 200, 224, 0.36)';
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 6. Active A* Breadcrumb Path & Target Ring
  if (activePath.length > 0 && player.isMoving) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 198, 86, 0.8)';
    activePath.forEach((pt, idx) => {
      if (idx === activePath.length - 1) return;
      const sp = gridToScreen(pt.x, pt.y, iso);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3.0, 0, Math.PI * 2);
      ctx.fill();
    });
    const last = activePath[activePath.length - 1];
    const lp = gridToScreen(last.x, last.y, iso);
    const pulse = 0.6 + Math.sin(timeSec * 8) * 0.3;
    ctx.strokeStyle = `rgba(255, 194, 82, ${pulse})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(lp.x, lp.y, iso.tileW * 0.24, iso.tileH * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Depth-Sorted Renderables: Commuter Train, 4 Vehicles (Horizontal + Vertical!), Bridges, Buildings, Decors, NPCs & Raka
  interface DrawNode {
    depth: number;
    draw: () => void;
  }
  const nodes: DrawNode[] = [];

  // Live Animated Japanese Commuter Train (電車) gliding along gy = 0.45
  const trainCycle = (timeSec * 2.4) % 60;
  const trainHeadGx = trainCycle - 6;
  if (trainHeadGx > -5 && trainHeadGx < TOWN_W + 4) {
    nodes.push({
      depth: Math.max(0, trainHeadGx) + 1.1,
      draw: () => drawCommuterTrain(ctx, iso, trainHeadGx, pal.lampsOn),
    });
  }

  // Live Animated Vehicle 1: Westbound Sage Kei-van on North Blvd (gy = 10.12)
  const car1Cycle = (timeSec * 1.65) % 54;
  const car1Gx = TOWN_W + 2 - car1Cycle;
  if (car1Gx > -1.5 && car1Gx < TOWN_W + 0.5) {
    nodes.push({
      depth: car1Gx + 10.5 + 0.6,
      draw: () => drawKeiCar(ctx, iso, car1Gx, 10.12, pal.lampsOn, '#79a88e', '#5d8a72', false),
    });
  }

  // Live Animated Vehicle 2: Eastbound Cream & Coral Delivery Van on North Blvd (gy = 11.15)
  const car2Cycle = (timeSec * 1.45 + 18) % 56;
  const car2Gx = car2Cycle - 2.5;
  if (car2Gx > -1.5 && car2Gx < TOWN_W + 0.5) {
    nodes.push({
      depth: car2Gx + 11.5 + 0.6,
      draw: () => drawKeiCar(ctx, iso, car2Gx, 11.15, pal.lampsOn, '#d97859', '#b55c40', true),
    });
  }

  // Live Animated Vehicle 3: Eastbound Sky-Blue Compact Car on South Ring Blvd (gy = 21.15)
  const car3Cycle = (timeSec * 1.35 + 8) % 56;
  const car3Gx = car3Cycle - 2.5;
  if (car3Gx > -1.5 && car3Gx < TOWN_W + 0.5) {
    nodes.push({
      depth: car3Gx + 21.5 + 0.6,
      draw: () => drawKeiCar(ctx, iso, car3Gx, 21.15, pal.lampsOn, '#6d99ba', '#537c9c', true),
    });
  }

  // Live Animated Vehicle 4: Southbound Mustard Kei-Car cruising along Vertical West-Mid Street (gx = 13.42)!
  const vCarCycle = (timeSec * 1.2 + 5) % 28;
  const vCarGy = 4.8 + vCarCycle;
  if (vCarGy < 28.0) {
    nodes.push({
      depth: 13.8 + vCarGy + 0.6,
      draw: () => {
        drawIsoBox(ctx, iso, 13.42, vCarGy, 0.72, 1.18, 16, '#fff7e8', '#e0a94f', '#c48f39', 1.8);
        const topIso = { ...iso, originY: iso.originY - 14 };
        drawIsoBox(ctx, topIso, 13.48, vCarGy + 0.14, 0.6, 0.88, 10, '#fffdf6', '#cde6f0', '#b1d2e0', 1.4);
      },
    });
  }

  // Red North Bridge Railings (tx = 24, gy = 9..13)
  nodes.push({
    depth: 24.5 + 9.05,
    draw: () => drawBridgeRailing(ctx, iso, 23.8, 9.0, 1.4),
  });
  nodes.push({
    depth: 24.5 + 13.05,
    draw: () => drawBridgeRailing(ctx, iso, 23.8, 13.0, 1.4),
  });

  // Red South Bridge Railings (tx = 24, gy = 19..23)
  nodes.push({
    depth: 24.5 + 19.05,
    draw: () => drawBridgeRailing(ctx, iso, 23.8, 19.0, 1.4),
  });
  nodes.push({
    depth: 24.5 + 23.05,
    draw: () => drawBridgeRailing(ctx, iso, 23.8, 23.0, 1.4),
  });

  // Far-South Wooden Footbridge low railings
  nodes.push({
    depth: 24.5 + 27.02,
    draw: () => drawWoodBridgeRailing(ctx, iso, 23.8, 27.0, 1.4),
  });
  nodes.push({
    depth: 24.5 + 28.22,
    draw: () => drawWoodBridgeRailing(ctx, iso, 23.8, 28.2, 1.4),
  });

  // All Town Landmarks / Buildings
  for (const lm of TOWN_LANDMARKS) {
    const isHl = hoveredLandmarkId === lm.id || nearLandmarkId === lm.id;
    const depth = lm.gx + lm.w + lm.gy + lm.d - 0.6;
    nodes.push({
      depth,
      draw: () => drawLandmark(ctx, iso, lm, pal, isHl, timeSec),
    });
  }

  // Aesthetic Town Props, Houses, 6F Office Tower & Trees
  for (const dec of TOWN_DECORS) {
    const depth = dec.gx + (dec.w ?? 0.5) + dec.gy + (dec.d ?? 0.5) - 0.3;
    nodes.push({
      depth,
      draw: () => drawDecorProp(ctx, iso, dec, pal, timeSec),
    });
  }

  // 10 Strolling Local Residents & Shoppers across North Blvd, South Blvd & Vertical Streets
  for (const w of TOWN_WALKERS) {
    const span = w.end - w.start;
    const prog = (timeSec * w.speed + w.offset) % (span * 2);
    const reverse = prog > span;
    const coord = reverse ? w.end - (prog - span) : w.start + prog;
    const gx = w.axis === 'x' ? coord : w.fixedPos;
    const gy = w.axis === 'y' ? coord : w.fixedPos;
    nodes.push({
      depth: gx + gy + 0.3,
      draw: () => drawStrollingNpc(ctx, iso, gx, gy, reverse, w.coatColor, w.hairColor, w.bagColor, timeSec + w.offset),
    });
  }

  // 8 Ordinary Non-Story NPCs Guarding Building Entrances & Plazas
  for (const npc of TOWN_STATIC_NPCS) {
    nodes.push({
      depth: npc.gx + npc.gy + 0.3,
      draw: () => drawStaticTownNpc(ctx, iso, npc, timeSec),
    });
  }

  // Kenji at Sakura Park!
  nodes.push({
    depth: 30.8 + 14.0 + 0.3,
    draw: () => drawKenjiNpc(ctx, iso, 30.8, 14.0, timeSec),
  });

  // Protagonist Raka (wearing equipped outfit!)
  nodes.push({
    depth: player.gx + player.gy + 0.35,
    draw: () => drawProtagonist(ctx, iso, player, timeSec, state.equippedOutfit),
  });

  nodes.sort((a, b) => a.depth - b.depth);
  nodes.forEach((n) => n.draw());

  // 8. Sakura Petals / Raindrops
  if (isRaining) {
    ctx.save();
    ctx.strokeStyle = 'rgba(218, 236, 255, 0.56)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 46; i++) {
      const rx = ((i * 97 + timeSec * 120) % (width + 80)) - 40;
      const ry = ((i * 63 + timeSec * 520) % (height + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = pal.isNight ? 'rgba(255, 224, 154, 0.55)' : 'rgba(255, 198, 212, 0.88)';
    for (let i = 0; i < 20; i++) {
      const px = ((i * 113 + timeSec * 24 + Math.sin(timeSec + i) * 18) % (width + 40)) - 20;
      const py = ((i * 79 + timeSec * 19) % (height + 40)) - 20;
      ctx.beginPath();
      ctx.ellipse(px, py, 3.6, 2, timeSec + i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 9. Night/Evening Wash & Glowing Lamps
  ctx.fillStyle = pal.wash;
  ctx.fillRect(0, 0, width, height);

  if (pal.lampsOn) {
    TOWN_DECORS.filter((d) => d.kind === 'streetlamp' || d.kind === 'stone_lantern').forEach((lp) => {
      const sp = gridToScreen(lp.gx, lp.gy, iso);
      const radius = lp.kind === 'streetlamp' ? iso.tileW * 1.55 : iso.tileW * 0.85;
      const rg = ctx.createRadialGradient(sp.x, sp.y - 34, 6, sp.x, sp.y - 10, radius);
      rg.addColorStop(0, 'rgba(255, 212, 118, 0.44)');
      rg.addColorStop(1, 'rgba(255, 212, 118, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    });
  }

  // 10. Floating Action Tooltip
  const activeLmId = hoveredLandmarkId || nearLandmarkId;
  if (activeLmId && state.screen === 'playing' && (!player.bubbleText || player.bubbleTimer <= 0 || hoveredLandmarkId)) {
    const lm = TOWN_LANDMARKS.find((l) => l.id === activeLmId);
    if (lm) drawLandmarkTooltip(ctx, iso, lm);
  }
}

function drawRailwayTrack(ctx: CanvasRenderingContext2D, iso: IsoOrigin): void {
  // Wooden railway sleepers
  ctx.save();
  ctx.strokeStyle = '#6e4e37';
  ctx.lineWidth = 3;
  for (let x = 0.4; x < TOWN_W - 0.3; x += 0.6) {
    const a = gridToScreen(x, 0.35, iso);
    const b = gridToScreen(x, 1.15, iso);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Twin steel rails
  ctx.strokeStyle = '#5c6670';
  ctx.lineWidth = 2.4;
  [0.52, 0.98].forEach((ry) => {
    const l = gridToScreen(0, ry, iso);
    const r = gridToScreen(TOWN_W, ry, iso);
    ctx.beginPath();
    ctx.moveTo(l.x, l.y);
    ctx.lineTo(r.x, r.y);
    ctx.stroke();
  });
  ctx.restore();
}

function drawCommuterTrain(ctx: CanvasRenderingContext2D, iso: IsoOrigin, headGx: number, lampsOn: boolean): void {
  // 2-car Yamanote-inspired pastel-green & cream Japanese commuter train
  for (let car = 0; car < 2; car++) {
    const cx = headGx - car * 3.1;
    if (cx + 2.8 < 0 || cx > TOWN_W) continue;
    const drawX = Math.max(0, cx);
    const drawW = Math.min(TOWN_W, cx + 2.85) - drawX;
    if (drawW <= 0.2) continue;

    drawIsoBox(ctx, iso, drawX, 0.36, drawW, 0.78, 28, '#e3e8e5', '#f7f5ee', '#d9d5cc', 1.8);
    // Iconic green horizontal stripe along train car
    const s0 = gridToScreen(drawX, 1.15, iso);
    const s1 = gridToScreen(drawX + drawW, 1.15, iso);
    drawPoly(
      ctx,
      [{ x: s0.x, y: s0.y - 12 }, { x: s1.x, y: s1.y - 12 }, { x: s1.x, y: s1.y - 6 }, { x: s0.x, y: s0.y - 6 }],
      '#58a363',
      INK,
      1.2
    );
    // Glowing passenger windows
    drawPoly(
      ctx,
      [{ x: s0.x + 5, y: s0.y - 23 }, { x: s1.x - 5, y: s1.y - 23 }, { x: s1.x - 5, y: s1.y - 14 }, { x: s0.x + 5, y: s0.y - 14 }],
      lampsOn ? '#ffe494' : '#c9e6f0',
      INK,
      1.2
    );
  }
}

function drawKeiCar(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  gx: number,
  gy: number,
  lampsOn: boolean,
  bodyLeft: string,
  bodyRight: string,
  headingEast: boolean
): void {
  const drawX = Math.max(0, gx);
  const drawW = Math.min(TOWN_W, gx + 1.25) - drawX;
  if (drawW <= 0.25) return;
  drawIsoBox(ctx, iso, drawX, gy, drawW, 0.72, 16, '#fff7e8', bodyLeft, bodyRight, 1.8);
  const topIso = { ...iso, originY: iso.originY - 14 };
  drawIsoBox(ctx, topIso, drawX + 0.12, gy + 0.05, Math.max(0.2, drawW - 0.24), 0.62, 10, '#fffdf6', '#cde6f0', '#b1d2e0', 1.4);
  if (lampsOn) {
    const front = gridToScreen(headingEast ? drawX + drawW : drawX, gy + 0.36, iso);
    ctx.fillStyle = 'rgba(255, 226, 130, 0.78)';
    ctx.beginPath();
    ctx.arc(front.x + (headingEast ? 4 : -4), front.y - 7, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWoodBridgeRailing(ctx: CanvasRenderingContext2D, iso: IsoOrigin, gx: number, gy: number, len: number): void {
  const p0 = gridToScreen(gx, gy, iso);
  const p1 = gridToScreen(gx + len, gy, iso);
  const h = 11;
  drawPoly(
    ctx,
    [{ x: p0.x, y: p0.y - h }, { x: p1.x, y: p1.y - h }, { x: p1.x, y: p1.y - h + 4 }, { x: p0.x, y: p0.y - h + 4 }],
    '#9c6e45',
    INK,
    1.5
  );
  [p0, p1].forEach((p) => {
    ctx.fillStyle = '#8a5d36';
    ctx.fillRect(p.x - 2.5, p.y - h - 2, 5, h + 2);
    ctx.strokeRect(p.x - 2.5, p.y - h - 2, 5, h + 2);
  });
}

function drawBridgeRailing(ctx: CanvasRenderingContext2D, iso: IsoOrigin, gx: number, gy: number, len: number): void {
  const p0 = gridToScreen(gx, gy, iso);
  const p1 = gridToScreen(gx + len, gy, iso);
  const h = 16;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawPoly(
    ctx,
    [{ x: p0.x, y: p0.y - h }, { x: p1.x, y: p1.y - h }, { x: p1.x, y: p1.y - h + 5 }, { x: p0.x, y: p0.y - h + 5 }],
    '#cf4d3a',
    INK,
    1.8
  );
  [p0, p1].forEach((p) => {
    ctx.fillStyle = '#cf4d3a';
    ctx.fillRect(p.x - 3, p.y - h - 4, 6, h + 4);
    ctx.strokeRect(p.x - 3, p.y - h - 4, 6, h + 4);
    ctx.fillStyle = '#ffcf63';
    ctx.beginPath();
    ctx.arc(p.x, p.y - h - 5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

function drawDecorProp(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  dec: TownDecorProp,
  pal: ReturnType<typeof getTownPalette>,
  timeSec: number
): void {
  const lampsOn = pal.lampsOn;
  const sp = gridToScreen(dec.gx + 0.3, dec.gy + 0.3, iso);
  switch (dec.kind) {
    case 'tree_green':
    case 'tree_sakura': {
      const isSakura = dec.kind === 'tree_sakura';
      const sway = Math.sin(timeSec * 1.8 + dec.gx) * 2.2;
      ctx.fillStyle = 'rgba(74, 46, 32, 0.2)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 2, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c533a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(sp.x - 4.5, sp.y - 36, 9, 36);
      ctx.strokeRect(sp.x - 4.5, sp.y - 36, 9, 36);
      const colors = isSakura ? ['#f7b7c6', '#f2a0b5', '#fbd2dc'] : ['#589462', '#467d50', '#73ad73'];
      [
        { dx: -14 + sway, dy: -40, r: 15, c: colors[0] },
        { dx: 13 + sway, dy: -42, r: 16, c: colors[1] },
        { dx: 0 + sway, dy: -53, r: 19, c: colors[2] },
      ].forEach((pf) => {
        ctx.fillStyle = pf.c;
        ctx.beginPath();
        ctx.arc(sp.x + pf.dx, sp.y + pf.dy, pf.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case 'house_cream':
    case 'house_wood': {
      const w = dec.w ?? 2.8;
      const d = dec.d ?? 2.2;
      const h = iso.tileH * 2.55;
      const isWood = dec.kind === 'house_wood';
      drawIsoBox(
        ctx,
        iso,
        dec.gx,
        dec.gy,
        w,
        d,
        h,
        isWood ? '#6e5c52' : '#857063',
        isWood ? '#d4b48c' : '#f7f0e1',
        isWood ? '#bfa078' : '#e6dcc8',
        1.9
      );
      drawMultiStoryFacade(
        ctx,
        iso,
        dec.gx,
        dec.gy,
        w,
        d,
        h,
        2,
        1,
        2,
        1,
        pal.windowGlow,
        isWood ? 'rgba(90,62,42,0.55)' : 'rgba(130,104,84,0.5)'
      );
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(
        ctx,
        roofIso,
        dec.gx - 0.12,
        dec.gy - 0.12,
        w + 0.24,
        d + 0.24,
        12,
        isWood ? '#57463e' : '#735a4b',
        isWood ? '#473932' : '#5e493d',
        isWood ? '#382c26' : '#4a392f',
        1.8
      );
      // Ground-floor warm window & wooden front door
      const w0 = gridToScreen(dec.gx + 0.4, dec.gy + d + 0.01, iso);
      const w1 = gridToScreen(dec.gx + 1.25, dec.gy + d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: w0.x, y: w0.y - 30 }, { x: w1.x, y: w1.y - 30 }, { x: w1.x, y: w1.y - 10 }, { x: w0.x, y: w0.y - 10 }],
        pal.windowGlow,
        INK,
        1.4
      );
      const d0 = gridToScreen(dec.gx + w - 0.85, dec.gy + d + 0.01, iso);
      const d1 = gridToScreen(dec.gx + w - 0.32, dec.gy + d + 0.01, iso);
      drawPoly(ctx, [{ x: d0.x, y: d0.y - 28 }, { x: d1.x, y: d1.y - 28 }, d1, d0], '#855a3b', INK, 1.4);
      break;
    }

    case 'office_tower': {
      // Towering 6-story modern Tokyo corporate skyscraper!
      const w = dec.w ?? 4.4;
      const d = dec.d ?? 3.0;
      const h = iso.tileH * 7.1;
      drawIsoBox(ctx, iso, dec.gx, dec.gy, w, d, h, '#758fa3', '#d5e0e8', '#b8c8d4', 2.1);
      const winColor = pal.lampsOn ? 'rgba(255, 224, 134, 0.92)' : '#9ec6db';
      const altWin = pal.lampsOn ? 'rgba(130, 165, 192, 0.72)' : '#badbeb';
      drawMultiStoryFacade(ctx, iso, dec.gx, dec.gy, w, d, h, 6, 1, 5, 3, winColor, '#5b7285', altWin);
      // Ground-floor double-glass corporate lobby
      const l0 = gridToScreen(dec.gx + 0.55, dec.gy + d + 0.01, iso);
      const l1 = gridToScreen(dec.gx + w - 0.55, dec.gy + d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: l0.x, y: l0.y - h / 6 + 3 }, { x: l1.x, y: l1.y - h / 6 + 3 }, l1, l0],
        pal.lampsOn ? 'rgba(255, 234, 165, 0.94)' : '#c2e1f0',
        INK,
        1.6
      );
      // Stepped architectural crown + HVAC penthouse + blinking aviation antenna
      const topIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, topIso, dec.gx - 0.08, dec.gy - 0.08, w + 0.16, d + 0.16, 9, '#5b7285', '#495d6e', '#3a4b59', 1.8);
      const pentIso = { ...topIso, originY: topIso.originY - 9 };
      drawIsoBox(ctx, pentIso, dec.gx + 0.9, dec.gy + 0.7, w - 1.8, d - 1.4, 18, '#8fa6b8', '#6e8496', '#586d7d', 1.6);
      const ant = gridToScreen(dec.gx + w * 0.5, dec.gy + d * 0.5, { ...pentIso, originY: pentIso.originY - 18 });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ant.x, ant.y);
      ctx.lineTo(ant.x, ant.y - 34);
      ctx.stroke();
      ctx.fillStyle = Math.floor(timeSec * 2) % 2 === 0 ? '#ff5447' : '#8c2d26';
      ctx.beginPath();
      ctx.arc(ant.x, ant.y - 36, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSignBadge(ctx, gridToScreen(dec.gx + w * 0.5, dec.gy + d * 0.5, iso), -h - 32, '🏢 東ビジネスビル');
      break;
    }

    case 'utility_pole': {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = '#75706a';
      ctx.fillRect(sp.x - 2.5, sp.y - 62, 5, 62);
      ctx.strokeRect(sp.x - 2.5, sp.y - 62, 5, 62);
      ctx.fillRect(sp.x - 14, sp.y - 54, 28, 3.5);
      ctx.strokeRect(sp.x - 14, sp.y - 54, 28, 3.5);
      break;
    }

    case 'hedge': {
      const w = dec.w ?? 1.2;
      const d = dec.d ?? 0.45;
      drawIsoBox(ctx, iso, dec.gx, dec.gy, w, d, 14, '#6aa367', '#4e854c', '#3e6e3d', 1.6);
      break;
    }

    case 'flower_bed': {
      const w = dec.w ?? 1.0;
      const d = dec.d ?? 0.45;
      drawIsoBox(ctx, iso, dec.gx, dec.gy, w, d, 7, '#6b9c63', '#b8724b', '#9c5b38', 1.4);
      const blossoms = ['#ffdf6b', '#ff9db2', '#fff8eb', '#ffa65c'];
      for (let i = 0; i < 4; i++) {
        const bp = gridToScreen(dec.gx + 0.18 + i * (w * 0.22), dec.gy + d * 0.45, iso);
        ctx.fillStyle = blossoms[i % blossoms.length];
        ctx.beginPath();
        ctx.arc(bp.x, bp.y - 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'postbox': {
      ctx.fillStyle = 'rgba(74, 46, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 1, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cf4838';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(sp.x - 7, sp.y - 28, 14, 28, [6, 6, 2, 2]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(sp.x - 5, sp.y - 21, 10, 2.5);
      ctx.fillStyle = '#fffdf6';
      ctx.fillRect(sp.x - 4, sp.y - 14, 8, 2);
      ctx.fillRect(sp.x - 1, sp.y - 14, 2, 6);
      break;
    }

    case 'bus_stop': {
      drawIsoBox(ctx, iso, dec.gx, dec.gy, 0.9, 0.45, 9, '#c99361', '#a67446', '#8a5d34', 1.5);
      const signPt = gridToScreen(dec.gx + 1.0, dec.gy + 0.25, iso);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(signPt.x, signPt.y);
      ctx.lineTo(signPt.x, signPt.y - 38);
      ctx.stroke();
      ctx.fillStyle = '#3b8da8';
      ctx.beginPath();
      ctx.arc(signPt.x, signPt.y - 40, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf6';
      ctx.fillRect(signPt.x - 4.5, signPt.y - 42, 9, 4);
      break;
    }

    case 'bike_rack': {
      [0, 12].forEach((off, idx) => {
        const bx = sp.x + off - 6;
        const by = sp.y + idx * 4;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(bx - 7, by - 5, 5, 0, Math.PI * 2);
        ctx.arc(bx + 7, by - 5, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = idx === 0 ? '#3f7d63' : '#cf5946';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bx - 7, by - 5);
        ctx.lineTo(bx, by - 13);
        ctx.lineTo(bx + 7, by - 5);
        ctx.moveTo(bx + 4, by - 14);
        ctx.lineTo(bx + 7, by - 5);
        ctx.stroke();
      });
      break;
    }

    case 'bench': {
      drawIsoBox(ctx, iso, dec.gx, dec.gy, 0.95, 0.45, 9, '#c99361', '#a67446', '#8a5d34', 1.6);
      break;
    }

    case 'stone_lantern': {
      ctx.fillStyle = '#b9b2a6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(sp.x - 4, sp.y - 22, 8, 22);
      ctx.strokeRect(sp.x - 4, sp.y - 22, 8, 22);
      ctx.fillStyle = lampsOn ? '#ffe184' : '#e8e0d2';
      ctx.fillRect(sp.x - 5, sp.y - 30, 10, 8);
      ctx.strokeRect(sp.x - 5, sp.y - 30, 10, 8);
      drawPoly(ctx, [{ x: sp.x - 9, y: sp.y - 30 }, { x: sp.x, y: sp.y - 37 }, { x: sp.x + 9, y: sp.y - 30 }], '#9c9589', INK, 1.6);
      break;
    }

    case 'streetlamp': {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillStyle = '#5c5552';
      ctx.fillRect(sp.x - 2.5, sp.y - 46, 5, 46);
      ctx.strokeRect(sp.x - 2.5, sp.y - 46, 5, 46);
      ctx.fillStyle = lampsOn ? '#ffe184' : '#f2ece1';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - 49, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'traffic_light': {
      const isGreen = Math.floor(timeSec / 6) % 2 === 0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillStyle = '#6e7378';
      ctx.fillRect(sp.x - 2.5, sp.y - 52, 5, 52);
      ctx.strokeRect(sp.x - 2.5, sp.y - 52, 5, 52);
      ctx.fillStyle = '#4a4f54';
      ctx.beginPath();
      ctx.roundRect(sp.x - 14, sp.y - 56, 28, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isGreen ? '#4ce080' : '#2d4736';
      ctx.beginPath();
      ctx.arc(sp.x - 7, sp.y - 50, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#594e2c';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - 50, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = !isGreen ? '#ff594d' : '#572d2b';
      ctx.beginPath();
      ctx.arc(sp.x + 7, sp.y - 50, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'fumikiri': {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.fillStyle = '#f2c23d';
      ctx.fillRect(sp.x - 2.5, sp.y - 34, 5, 34);
      ctx.strokeRect(sp.x - 2.5, sp.y - 34, 5, 34);
      ctx.strokeStyle = '#332924';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sp.x - 8, sp.y - 36);
      ctx.lineTo(sp.x + 8, sp.y - 26);
      ctx.moveTo(sp.x + 8, sp.y - 36);
      ctx.lineTo(sp.x - 8, sp.y - 26);
      ctx.stroke();
      break;
    }
  }
}

function drawLandmark(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  lm: TownLandmark,
  pal: ReturnType<typeof getTownPalette>,
  highlight: boolean,
  timeSec: number
): void {
  const strokeW = highlight ? 2.8 : 2;
  switch (lm.kind) {
    case 'apartment': {
      // 3-Story Authentic Japanese Apartemen (さくら荘 · 3 Lantai)
      const h = iso.tileH * 3.85;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#996c4d', '#f5e4ca', '#e5cfa9', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 3, 1, 3, 2, pal.windowGlow, '#a67b5b');
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.12, lm.gy - 0.12, lm.w + 0.24, lm.d + 0.24, 12, '#7d563c', '#694630', '#543624', 2);
      // Ground-floor apartment doorway & flanking windows
      const d0 = gridToScreen(lm.gx + lm.w * 0.5 - 0.42, lm.gy + lm.d + 0.01, iso);
      const d1 = gridToScreen(lm.gx + lm.w * 0.5 + 0.42, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: d0.x, y: d0.y - 32 }, { x: d1.x, y: d1.y - 32 }, d1, d0], highlight ? '#789cb3' : '#58788c', INK, 1.8);
      [0.35, lm.w - 1.1].forEach((off) => {
        const w0 = gridToScreen(lm.gx + off, lm.gy + lm.d + 0.01, iso);
        const w1 = gridToScreen(lm.gx + off + 0.72, lm.gy + lm.d + 0.01, iso);
        drawPoly(
          ctx,
          [{ x: w0.x, y: w0.y - 28 }, { x: w1.x, y: w1.y - 28 }, { x: w1.x, y: w1.y - 11 }, { x: w0.x, y: w0.y - 11 }],
          pal.windowGlow,
          INK,
          1.4
        );
      });
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 24, `🏠 ${lm.jpSign}`);
      break;
    }

    case 'office': {
      // 5-Story Modern Japanese Office Tower (さくらオフィス · 5 Lantai)
      const h = iso.tileH * 6.0;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#6f8ea6', '#dce6ee', '#bfd0de', strokeW);
      const winColor = pal.lampsOn ? 'rgba(255, 224, 134, 0.94)' : '#9ec6db';
      const altWin = pal.lampsOn ? 'rgba(135, 168, 194, 0.72)' : '#bde0f0';
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 5, 1, 5, 3, winColor, '#4e677a', altWin);
      // Grand glazed corporate lobby with dark-steel awning canopy
      const l0 = gridToScreen(lm.gx + 0.55, lm.gy + lm.d + 0.01, iso);
      const l1 = gridToScreen(lm.gx + lm.w - 0.55, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: l0.x, y: l0.y - h / 5 + 2 }, { x: l1.x, y: l1.y - h / 5 + 2 }, l1, l0],
        pal.lampsOn ? 'rgba(255, 236, 170, 0.95)' : '#cbe8f5',
        INK,
        1.7
      );
      const canIso = { ...iso, originY: iso.originY - h / 5 };
      drawIsoBox(ctx, canIso, lm.gx + 0.35, lm.gy + lm.d - 0.15, lm.w - 0.7, 0.55, 5, '#4c6578', '#394f5e', '#2c3d4a', 1.4);
      // Rooftop architectural parapet, HVAC units & twin antennas
      const topIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, topIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 9, '#546f85', '#42596b', '#344757', 1.9);
      const pentIso = { ...topIso, originY: topIso.originY - 9 };
      drawIsoBox(ctx, pentIso, lm.gx + 0.95, lm.gy + 0.65, 1.5, 1.1, 14, '#92a9ba', '#738b9e', '#5d7385', 1.5);
      drawIsoBox(ctx, pentIso, lm.gx + 2.85, lm.gy + 1.0, 0.9, 0.85, 10, '#c2ccd4', '#9aa6b0', '#7e8a94', 1.4);
      const ant = gridToScreen(lm.gx + 1.7, lm.gy + 1.2, { ...pentIso, originY: pentIso.originY - 14 });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ant.x, ant.y);
      ctx.lineTo(ant.x, ant.y - 26);
      ctx.stroke();
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 32, `🏢 ${lm.jpSign}`);
      break;
    }

    case 'clothing': {
      // Chic 2-Story Japanese Clothing Boutique (洋服店 · 2 Lantai)
      const h = iso.tileH * 2.85;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#c26b7c', '#fff6f8', '#f0dde1', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 3, 2, pal.windowGlow, '#c26b7c');
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 10, '#ad5869', '#944656', '#7d3846', 1.7);
      // Boutique display window with colorful hanging outfits
      const w0 = gridToScreen(lm.gx + 0.3, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.3, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: w0.x, y: w0.y - 31 }, { x: w1.x, y: w1.y - 31 }, { x: w1.x, y: w1.y - 5 }, { x: w0.x, y: w0.y - 5 }],
        pal.lampsOn ? 'rgba(255, 232, 165, 0.94)' : '#f5e8ef',
        INK,
        1.6
      );
      // Cute striped boutique canopy above storefront
      const awIso = { ...iso, originY: iso.originY - 31 };
      drawIsoBox(ctx, awIso, lm.gx + 0.15, lm.gy + lm.d - 0.12, lm.w - 0.3, 0.42, 6, '#e895a5', '#c26b7c', '#9e5060', 1.4);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `👕 ${lm.jpSign}`);
      break;
    }

    case 'furniture': {
      // Spacious 3-Story Japanese Furniture & Home Store (家具屋 · 3 Lantai)
      const h = iso.tileH * 3.85;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#4e7868', '#f7f1e3', '#e6dcc8', strokeW);
      drawMultiStoryFacade(
        ctx,
        iso,
        lm.gx,
        lm.gy,
        lm.w,
        lm.d,
        h,
        3,
        1,
        4,
        2,
        pal.lampsOn ? 'rgba(255, 224, 140, 0.94)' : '#d9ebe3',
        '#4e7868'
      );
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.1, lm.gy - 0.1, lm.w + 0.2, lm.d + 0.2, 11, '#3c6153', '#2f4f43', '#243d34', 1.8);
      // Wide ground showroom glass displaying warm interior
      const g0 = gridToScreen(lm.gx + 0.4, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.4, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: g0.x, y: g0.y - 34 }, { x: g1.x, y: g1.y - 34 }, { x: g1.x, y: g1.y - 4 }, { x: g0.x, y: g0.y - 4 }],
        pal.lampsOn ? 'rgba(255, 234, 160, 0.94)' : '#e4f0e8',
        INK,
        1.7
      );
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 24, `🛋️ ${lm.jpSign}`);
      break;
    }

    case 'station': {
      // Wide 2-Story Japanese Commuter Station (さくら駅 · 2 Lantai Luas)
      const h = iso.tileH * 3.0;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#5b7c8c', '#f6efe4', '#e3d8c8', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 4, 2, pal.lampsOn ? 'rgba(255, 224, 134, 0.9)' : '#bfe0ee', '#446575');
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.14, lm.gy - 0.12, lm.w + 0.28, lm.d + 0.24, 12, '#446575', '#365261', '#29404d', 2);
      // Wide concourse glass entrance gates
      const g0 = gridToScreen(lm.gx + 0.55, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.55, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: g0.x, y: g0.y - 34 }, { x: g1.x, y: g1.y - 34 }, g1, g0],
        pal.lampsOn ? 'rgba(255, 226, 138, 0.92)' : '#cce6f0',
        INK,
        1.8
      );
      const clk = gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d + 0.02, iso);
      ctx.fillStyle = '#fffdf6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(clk.x, clk.y - h * 0.52, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(clk.x, clk.y - h * 0.52);
      ctx.lineTo(clk.x, clk.y - h * 0.52 - 5.5);
      ctx.moveTo(clk.x, clk.y - h * 0.52);
      ctx.lineTo(clk.x + 4.5, clk.y - h * 0.52 + 1);
      ctx.stroke();
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 24, `🚉 ${lm.jpSign}`);
      break;
    }

    case 'cityhall': {
      // Grand 4-Story Civic Building (さくら区役所 · 4 Lantai)
      const h = iso.tileH * 4.7;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#788996', '#f2ede2', '#dfd8c8', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 4, 1, 5, 3, pal.windowGlow, '#6d7c87');
      const topIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, topIso, lm.gx + 0.2, lm.gy + 0.2, lm.w - 0.4, lm.d - 0.4, 13, '#5f707d', '#4d5d69', '#3d4a54', 1.8);
      // Grand pillared entrance glass
      const g0 = gridToScreen(lm.gx + 0.85, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.85, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: g0.x, y: g0.y - 34 }, { x: g1.x, y: g1.y - 34 }, g1, g0], pal.windowGlow, INK, 1.6);
      const fp = gridToScreen(lm.gx + 0.7, lm.gy + 0.7, { ...topIso, originY: topIso.originY - 13 });
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(fp.x, fp.y - 2);
      ctx.lineTo(fp.x, fp.y - 34);
      ctx.stroke();
      ctx.fillStyle = '#3b8da8';
      ctx.fillRect(fp.x, fp.y - 34, 18, 11);
      ctx.strokeRect(fp.x, fp.y - 34, 18, 11);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 32, `🏛️ ${lm.jpSign}`);
      break;
    }

    case 'laundry': {
      // Cozy 1-Story Coin Laundry
      const h = iso.tileH * 1.95;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#6ca9c9', '#f7fbff', '#e1eef5', strokeW);
      const awIso = { ...iso, originY: iso.originY - h + 12 };
      drawIsoBox(ctx, awIso, lm.gx - 0.06, lm.gy - 0.06, lm.w + 0.12, lm.d + 0.12, 10, '#5a99ba', '#e88b5a', '#4881a1', 1.6);
      [0.6, 1.4, 2.2].forEach((off) => {
        const dp = gridToScreen(lm.gx + off, lm.gy + lm.d + 0.02, iso);
        ctx.fillStyle = '#cbe7f5';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y - 16, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 18, `🧺 ${lm.jpSign}`);
      break;
    }

    case 'bookstore': {
      // 2-Story Classic Bookshop (本屋 · 2 Lantai)
      const h = iso.tileH * 2.9;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#4d785e', '#f7efe0', '#e3d7c0', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 3, 2, pal.windowGlow, '#3d634d');
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 10, '#3d634d', '#2e4f3c', '#233d2e', 1.6);
      const w0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: w0.x, y: w0.y - 32 }, { x: w1.x, y: w1.y - 32 }, { x: w1.x, y: w1.y - 6 }, { x: w0.x, y: w0.y - 6 }], pal.windowGlow, INK, 1.6);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `📚 ${lm.jpSign}`);
      break;
    }

    case 'postoffice': {
      // 2-Story Japan Post Office (郵便局 · 2 Lantai)
      const h = iso.tileH * 2.8;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#cf4d3a', '#fcf7ee', '#e8dfd1', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 3, 2, pal.windowGlow, '#cf4d3a');
      const awIso = { ...iso, originY: iso.originY - h + 10 };
      drawIsoBox(ctx, awIso, lm.gx - 0.06, lm.gy - 0.06, lm.w + 0.12, lm.d + 0.12, 9, '#cf4d3a', '#b53c2b', '#942e20', 1.5);
      const g0 = gridToScreen(lm.gx + 0.4, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.4, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: g0.x, y: g0.y - 30 }, { x: g1.x, y: g1.y - 30 }, g1, g0], pal.windowGlow, INK, 1.6);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `📮 ${lm.jpSign}`);
      break;
    }

    case 'ramen': {
      // Intimate 1-Story Ramen Shop (ラーメン)
      const h = iso.tileH * 1.9;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#8c4b39', '#f5e2c4', '#e0caa6', strokeW);
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 10, '#b84232', '#993326', '#7d281e', 1.6);
      const n0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.02, iso);
      const n1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.02, iso);
      drawPoly(ctx, [{ x: n0.x, y: n0.y - 34 }, { x: n1.x, y: n1.y - 34 }, { x: n1.x, y: n1.y - 18 }, { x: n0.x, y: n0.y - 18 }], '#cf4d3a', INK, 1.5);
      const lan = gridToScreen(lm.gx + 0.25, lm.gy + lm.d + 0.12, iso);
      ctx.fillStyle = pal.lampsOn ? '#ffde7d' : '#ff9d78';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(lan.x, lan.y - 24, 5.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 20, `🍜 ${lm.jpSign}`);
      break;
    }

    case 'bakery': {
      // Intimate 1-Story Pan-ya Bakery (パン屋)
      const h = iso.tileH * 1.95;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#d98a3c', '#fff7e6', '#ebd9be', strokeW);
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.06, lm.gy - 0.06, lm.w + 0.12, lm.d + 0.12, 9, '#c9742c', '#f5c782', '#ab5e1e', 1.6);
      const w0 = gridToScreen(lm.gx + 0.25, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.25, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: w0.x, y: w0.y - 32 }, { x: w1.x, y: w1.y - 32 }, { x: w1.x, y: w1.y - 8 }, { x: w0.x, y: w0.y - 8 }], pal.windowGlow, INK, 1.5);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 18, `🍞 ${lm.jpSign}`);
      break;
    }

    case 'sento': {
      // Wide Traditional Japanese Bathhouse (銭湯) with Tall Brick Chimney
      const h = iso.tileH * 2.55;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#4c7b96', '#f2e8d5', '#dfd2bc', strokeW);
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.12, lm.gy - 0.1, lm.w + 0.24, lm.d + 0.2, 11, '#3d667d', '#315366', '#264252', 1.8);
      // Tall brick Sento chimney with rising warm steam puff!
      const chIso = { ...roofIso, originY: roofIso.originY - 11 };
      drawIsoBox(ctx, chIso, lm.gx + 0.45, lm.gy + 0.35, 0.56, 0.56, 42, '#8c614d', '#b86c52', '#99553e', 1.6);
      const st = gridToScreen(lm.gx + 0.73, lm.gy + 0.63, chIso);
      const ph = (timeSec * 0.7) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - ph) * 0.72;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(st.x + Math.sin(timeSec * 2) * 3.5, st.y - 46 - ph * 22, 7 + ph * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const n0 = gridToScreen(lm.gx + 0.9, lm.gy + lm.d + 0.02, iso);
      const n1 = gridToScreen(lm.gx + lm.w - 0.9, lm.gy + lm.d + 0.02, iso);
      drawPoly(ctx, [{ x: n0.x, y: n0.y - 36 }, { x: n1.x, y: n1.y - 36 }, { x: n1.x, y: n1.y - 18 }, { x: n0.x, y: n0.y - 18 }], '#4c7b96', INK, 1.5);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 26, `♨️ ${lm.jpSign}`);
      break;
    }

    case 'konbini': {
      // Wide 1-Story Konbini 24H
      const h = iso.tileH * 2.05;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#e8e2d5', '#fbf8f1', '#ebe3d5', strokeW);
      const stIso = { ...iso, originY: iso.originY - h + 13 };
      drawIsoBox(ctx, stIso, lm.gx - 0.06, lm.gy - 0.06, lm.w + 0.12, lm.d + 0.12, 13, '#3c8569', '#e57b42', '#2f6f57', 1.8);
      const g0 = gridToScreen(lm.gx + 0.28, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.28, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: g0.x, y: g0.y - h * 0.64 }, { x: g1.x, y: g1.y - h * 0.64 }, { x: g1.x, y: g1.y - 4 }, { x: g0.x, y: g0.y - 4 }],
        pal.lampsOn ? 'rgba(255, 232, 148, 0.94)' : 'rgba(218, 242, 248, 0.88)',
        INK,
        1.8
      );
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 18, `🏪 ${lm.jpSign}`);
      break;
    }

    case 'supermarket': {
      // Bright 2-Story Japanese Supermarket & 100-Yen Shop (スーパー・百均)
      const h = iso.tileH * 2.85;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#e8933c', '#fff9ee', '#ede2ce', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 3, 2, pal.windowGlow, '#d97a26');
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.1, lm.gy - 0.1, lm.w + 0.2, lm.d + 0.2, 11, '#d97a26', '#bf6417', '#9c4e0e', 1.7);
      // Wide glass supermarket storefront + produce baskets outside!
      const g0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const g1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: g0.x, y: g0.y - 31 }, { x: g1.x, y: g1.y - 31 }, { x: g1.x, y: g1.y - 3 }, { x: g0.x, y: g0.y - 3 }],
        pal.lampsOn ? 'rgba(255, 232, 152, 0.94)' : '#e6f7e1',
        INK,
        1.7
      );
      // Colorful fruit & veggie crates on left front
      drawIsoBox(ctx, iso, lm.gx + 0.18, lm.gy + lm.d + 0.06, 0.55, 0.35, 11, '#79b85c', '#c99352', '#a8763b', 1.3);
      drawIsoBox(ctx, iso, lm.gx + 0.82, lm.gy + lm.d + 0.06, 0.55, 0.35, 11, '#e86852', '#c99352', '#a8763b', 1.3);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 24, `🛒 ${lm.jpSign}`);
      break;
    }

    case 'electronics': {
      // Modern 2-Story Japanese Electronics Store (電気屋)
      const h = iso.tileH * 3.0;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#2f65a6', '#f2f7fc', '#dce6f2', strokeW);
      drawMultiStoryFacade(
        ctx,
        iso,
        lm.gx,
        lm.gy,
        lm.w,
        lm.d,
        h,
        2,
        1,
        3,
        2,
        pal.lampsOn ? 'rgba(130, 224, 255, 0.92)' : '#b8e2f5',
        '#2f65a6'
      );
      const topIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, topIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 12, '#24528a', '#1c406e', '#153154', 1.7);
      // Glowing cyan showroom window & neon accent strip
      const w0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(
        ctx,
        [{ x: w0.x, y: w0.y - 32 }, { x: w1.x, y: w1.y - 32 }, { x: w1.x, y: w1.y - 4 }, { x: w0.x, y: w0.y - 4 }],
        pal.lampsOn ? 'rgba(154, 232, 255, 0.95)' : '#cbeeff',
        INK,
        1.7
      );
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 24, `📱 ${lm.jpSign}`);
      break;
    }

    case 'bikeshop': {
      // Fresh 2-Story Neighborhood Bicycle & Sports Shop (自転車屋)
      const h = iso.tileH * 2.75;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#468a62', '#f7faf2', '#e1ebd9', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 2, 2, pal.windowGlow, '#397351');
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 10, '#397351', '#2c5c40', '#214731', 1.6);
      const w0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: w0.x, y: w0.y - 30 }, { x: w1.x, y: w1.y - 30 }, { x: w1.x, y: w1.y - 5 }, { x: w0.x, y: w0.y - 5 }], pal.windowGlow, INK, 1.6);
      // Display bicycle wheels right by the entrance
      const bp = gridToScreen(lm.gx + lm.w + 0.18, lm.gy + 1.2, iso);
      ctx.strokeStyle = '#d95b42';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bp.x - 5, bp.y - 5, 4.5, 0, Math.PI * 2);
      ctx.arc(bp.x + 6, bp.y - 5, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `🚲 ${lm.jpSign}`);
      break;
    }

    case 'warehouse': {
      // Wide Industrial Logistics Warehouse (物流倉庫)
      const h = iso.tileH * 2.85;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#8c99a6', '#d8cfc4', '#bfb5a8', strokeW);
      const roofIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, roofIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 8, '#738290', '#606f7d', '#4f5d6b', 1.7);
      // Twin front loading rolling shutters
      [0.45, 2.45].forEach((off) => {
        const b0 = gridToScreen(lm.gx + off, lm.gy + lm.d + 0.01, iso);
        const b1 = gridToScreen(lm.gx + off + 1.55, lm.gy + lm.d + 0.01, iso);
        drawPoly(ctx, [{ x: b0.x, y: b0.y - h * 0.56 }, { x: b1.x, y: b1.y - h * 0.56 }, b1, b0], '#a5aeb8', INK, 1.5);
      });
      // Side loading dock & stacked shipping crates
      const s0 = gridToScreen(lm.gx + lm.w + 0.01, lm.gy + 0.4, iso);
      const s1 = gridToScreen(lm.gx + lm.w + 0.01, lm.gy + lm.d - 0.4, iso);
      drawPoly(ctx, [{ x: s0.x, y: s0.y - h * 0.58 }, { x: s1.x, y: s1.y - h * 0.58 }, s1, s0], '#9ea8b3', INK, 1.6);
      drawIsoBox(ctx, iso, lm.gx + lm.w + 0.12, lm.gy + 0.25, 0.5, 0.5, 15, '#d8aa72', '#bd8c55', '#a67642', 1.5);
      drawIsoBox(ctx, iso, lm.gx + lm.w + 0.16, lm.gy + 0.88, 0.46, 0.46, 12, '#cf5946', '#b34332', '#943526', 1.5);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `📦 ${lm.jpSign}`);
      break;
    }

    case 'cafe': {
      // Cozy 2-Story Kissa Cafe (喫茶店 · 2 Lantai)
      const h = iso.tileH * 2.65;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#b86145', '#f3dfc4', '#e0c7a4', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 2, 2, pal.windowGlow, '#b86145');
      const awIso = { ...iso, originY: iso.originY - h };
      drawIsoBox(ctx, awIso, lm.gx - 0.08, lm.gy - 0.08, lm.w + 0.16, lm.d + 0.16, 10, '#c95c3c', '#b34a2d', '#943a20', 1.8);
      const w0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: w0.x, y: w0.y - 30 }, { x: w1.x, y: w1.y - 30 }, { x: w1.x, y: w1.y - 7 }, { x: w0.x, y: w0.y - 7 }], pal.windowGlow, INK, 1.6);
      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso), -h - 22, `☕ ${lm.jpSign}`);
      break;
    }

    case 'clinic': {
      // Clean 2-Story Medical Clinic & Pharmacy (クリニック · 2 Lantai)
      const h = iso.tileH * 2.95;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#78a691', '#f7faf5', '#e4ede4', strokeW);
      drawMultiStoryFacade(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, 2, 1, 3, 2, pal.windowGlow, '#78a691');
      const w0 = gridToScreen(lm.gx + 0.35, lm.gy + lm.d + 0.01, iso);
      const w1 = gridToScreen(lm.gx + lm.w - 0.35, lm.gy + lm.d + 0.01, iso);
      drawPoly(ctx, [{ x: w0.x, y: w0.y - 30 }, { x: w1.x, y: w1.y - 30 }, { x: w1.x, y: w1.y - 6 }, { x: w0.x, y: w0.y - 6 }], pal.windowGlow, INK, 1.5);
      const cPt = gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso);
      ctx.fillStyle = '#d85b4a';
      ctx.fillRect(cPt.x - 4, cPt.y - h - 6, 8, 22);
      ctx.fillRect(cPt.x - 11, cPt.y - h + 1, 22, 8);
      drawSignBadge(ctx, cPt, -h - 24, `🏥 ${lm.jpSign}`);
      break;
    }

    case 'park': {
      // Grand Sakura Park with Torii Gate & Twin Blooming Sakura Trees
      const tL = gridToScreen(lm.gx + 0.5, lm.gy + 0.6, iso);
      const tR = gridToScreen(lm.gx + 2.0, lm.gy + 0.6, iso);
      const th = 56;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillStyle = '#cf4d3a';
      ctx.fillRect(tL.x - 4.5, tL.y - th, 9, th);
      ctx.strokeRect(tL.x - 4.5, tL.y - th, 9, th);
      ctx.fillRect(tR.x - 4.5, tR.y - th, 9, th);
      ctx.strokeRect(tR.x - 4.5, tR.y - th, 9, th);
      drawPoly(
        ctx,
        [{ x: tL.x - 15, y: tL.y - th - 6 }, { x: tR.x + 15, y: tR.y - th - 6 }, { x: tR.x + 11, y: tR.y - th + 3 }, { x: tL.x - 11, y: tL.y - th + 3 }],
        '#cf4d3a',
        INK,
        2
      );
      drawPoly(
        ctx,
        [{ x: tL.x - 7, y: tL.y - th + 10 }, { x: tR.x + 7, y: tR.y - th + 10 }, { x: tR.x + 7, y: tR.y - th + 15 }, { x: tL.x - 7, y: tL.y - th + 15 }],
        '#cf4d3a',
        INK,
        1.6
      );

      // Twin blooming Sakura trees across the expanded park
      [
        { ox: 1.7, oy: 2.1, phase: 0 },
        { ox: 3.7, oy: 1.6, phase: 1.5 },
      ].forEach((tree) => {
        const tr = gridToScreen(lm.gx + tree.ox, lm.gy + tree.oy, iso);
        const sway = Math.sin(timeSec * 1.8 + tree.phase) * 2.5;
        ctx.fillStyle = '#7c533a';
        ctx.fillRect(tr.x - 5.5, tr.y - 46, 11, 46);
        ctx.strokeRect(tr.x - 5.5, tr.y - 46, 11, 46);
        [
          { dx: -18 + sway, dy: -50, r: 19, c: '#f7b7c6' },
          { dx: 17 + sway, dy: -52, r: 20, c: '#f3a4b8' },
          { dx: 0 + sway, dy: -66, r: 23, c: '#fad0da' },
        ].forEach((pf) => {
          ctx.fillStyle = pf.c;
          ctx.beginPath();
          ctx.arc(tr.x + pf.dx, tr.y + pf.dy, pf.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      });

      drawSignBadge(ctx, gridToScreen(lm.gx + lm.w * 0.45, lm.gy + lm.d * 0.45, iso), -92, `🌸 ${lm.jpSign}`);
      break;
    }

    case 'vending': {
      const h = 38;
      drawIsoBox(ctx, iso, lm.gx, lm.gy, lm.w, lm.d, h, '#e86852', '#fff9f0', '#e8d9c8', strokeW);
      const vp = gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d, iso);
      ctx.fillStyle = pal.lampsOn ? '#fff2b8' : '#d6eff7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.fillRect(vp.x - 10, vp.y - 31, 18, 17);
      ctx.strokeRect(vp.x - 10, vp.y - 31, 18, 17);
      ctx.fillStyle = '#3b8da8';
      ctx.fillRect(vp.x - 8, vp.y - 24, 14, 3);
      ctx.fillStyle = '#d85b4a';
      ctx.fillRect(vp.x - 8, vp.y - 18, 14, 3);
      break;
    }

    case 'signpost': {
      const sp = gridToScreen(lm.gx + 0.35, lm.gy + 0.35, iso);
      ctx.fillStyle = '#8c6142';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.fillRect(sp.x - 3, sp.y - 34, 6, 34);
      ctx.strokeRect(sp.x - 3, sp.y - 34, 6, 34);
      ctx.fillStyle = highlight ? '#ffdf91' : '#fff8e8';
      ctx.beginPath();
      ctx.roundRect(sp.x - 22, sp.y - 44, 44, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2f6f57';
      ctx.fillRect(sp.x - 18, sp.y - 39, 36, 3);
      ctx.fillStyle = '#c95843';
      ctx.fillRect(sp.x - 14, sp.y - 33, 28, 3);
      break;
    }

    case 'cat': {
      const catInfo = SAKURA_CATS[lm.catId ?? 'mikan'];
      const cp = gridToScreen(lm.gx + 0.35, lm.gy + 0.35, iso);
      const tailWag = Math.sin(timeSec * 4 + lm.gx) * 3;
      ctx.save();
      ctx.translate(cp.x, cp.y);
      ctx.fillStyle = 'rgba(74, 46, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = catInfo.tailColor;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, -3);
      ctx.quadraticCurveTo(15, -10 + tailWag, 12, -16 + tailWag);
      ctx.stroke();
      ctx.fillStyle = catInfo.coatColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -6, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-5, -14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -18);
      ctx.lineTo(-11, -24);
      ctx.lineTo(-6, -20);
      ctx.moveTo(-2, -20);
      ctx.lineTo(1, -24);
      ctx.lineTo(1, -18);
      ctx.fill();
      ctx.stroke();
      // Tiny name pill above cat
      ctx.font = '800 9.5px "Nunito", ui-rounded, system-ui, sans-serif';
      const tw = ctx.measureText(catInfo.name).width;
      const bw = tw + 12;
      ctx.fillStyle = highlight ? '#ffe39c' : 'rgba(255, 252, 244, 0.9)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -41, bw, 15, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(catInfo.name, 0, -33.5);
      ctx.restore();
      break;
    }
  }
}

function drawStaticTownNpc(ctx: CanvasRenderingContext2D, iso: IsoOrigin, npc: TownStaticNpc, timeSec: number): void {
  const pos = gridToScreen(npc.gx, npc.gy, iso);
  const bob = Math.sin(timeSec * 2.6 + npc.gx) * 1.2;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(0.86, 0.86);
  ctx.fillStyle = 'rgba(74,46,32,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -bob);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = npc.coatColor;
  ctx.beginPath();
  ctx.roundRect(-10, -39, 20, 25, 7);
  ctx.fill();
  ctx.stroke();
  if (npc.apronColor) {
    ctx.fillStyle = npc.apronColor;
    ctx.beginPath();
    ctx.roundRect(-7, -33, 14, 17, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#f5d2b3';
  ctx.beginPath();
  ctx.arc(0, -49, 12.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = npc.hairColor;
  ctx.beginPath();
  ctx.arc(0, -52, 12.5, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (npc.capColor) {
    ctx.fillStyle = npc.capColor;
    ctx.beginPath();
    ctx.arc(0, -55, 12, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-11, -56, 22, 4);
    ctx.strokeRect(-11, -56, 22, 4);
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-3.5, -48, 1.5, 0, Math.PI * 2);
  ctx.arc(3.5, -48, 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (npc.label) {
    ctx.font = '800 10.5px "Nunito", ui-rounded, system-ui, sans-serif';
    const tw = ctx.measureText(npc.label).width;
    const bw = tw + 14;
    ctx.fillStyle = 'rgba(255,253,246,0.9)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -79, bw, 17, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.label, 0, -70.5);
  }
  ctx.restore();
}

function drawKenjiNpc(ctx: CanvasRenderingContext2D, iso: IsoOrigin, gx: number, gy: number, timeSec: number): void {
  const pos = gridToScreen(gx, gy, iso);
  const bob = Math.sin(timeSec * 3.2) * 1.6;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(0.92, 0.92);
  ctx.fillStyle = 'rgba(74,46,32,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -bob);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#5c4d42';
  ctx.beginPath();
  ctx.roundRect(-8, -18, 6, 16, 3);
  ctx.roundRect(2, -18, 6, 16, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d98c4a';
  ctx.beginPath();
  ctx.roundRect(-11, -40, 22, 24, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5cfb0';
  ctx.beginPath();
  ctx.arc(0, -51, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2d2320';
  ctx.beginPath();
  ctx.arc(0, -55, 14, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-4, -50, 1.7, 0, Math.PI * 2);
  ctx.arc(4, -50, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '800 11px "Nunito", ui-rounded, system-ui, sans-serif';
  ctx.fillStyle = '#fffdf6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-24, -84, 48, 20, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kenji', 0, -74);
  ctx.restore();
}

function drawStrollingNpc(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  gx: number,
  gy: number,
  facingLeft: boolean,
  coatColor: string,
  hairColor: string,
  bagColor: string | undefined,
  timeSec: number
): void {
  const pos = gridToScreen(gx, gy, iso);
  const bob = Math.abs(Math.sin(timeSec * 6)) * 3.5;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(0.84, 0.84);
  ctx.fillStyle = 'rgba(74,46,32,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -bob);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.roundRect(-10, -38, 20, 24, 7);
  ctx.fill();
  ctx.stroke();
  if (bagColor) {
    ctx.fillStyle = bagColor;
    ctx.fillRect(facingLeft ? -14 : 6, -24, 8, 10);
    ctx.strokeRect(facingLeft ? -14 : 6, -24, 8, 10);
  }
  ctx.fillStyle = '#f5d2b3';
  ctx.beginPath();
  ctx.arc(0, -48, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(facingLeft ? 1 : -1, -51, 12.5, Math.PI * 0.85, Math.PI * 2.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSignBadge(ctx: CanvasRenderingContext2D, pt: { x: number; y: number }, yOff: number, text: string): void {
  ctx.save();
  ctx.font = '800 11.5px "Nunito", ui-rounded, system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  const w = tw + 16;
  const h = 22;
  const x = pt.x - w / 2;
  const y = pt.y + yOff;
  ctx.fillStyle = 'rgba(255, 252, 244, 0.92)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pt.x, y + h / 2);
  ctx.restore();
}

function drawLandmarkTooltip(ctx: CanvasRenderingContext2D, iso: IsoOrigin, lm: TownLandmark): void {
  const pt = gridToScreen(lm.gx + lm.w * 0.5, lm.gy + lm.d * 0.5, iso);
  const label = `${lm.icon} ${lm.actionLabel}`;
  const isSmall = lm.kind === 'cat' || lm.kind === 'vending' || lm.kind === 'signpost';
  ctx.save();
  ctx.font = '800 13px "Nunito", ui-rounded, system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  const w = tw + 28;
  const h = 32;
  const x = pt.x - w / 2;
  const y = pt.y - (isSmall ? 64 : 118);

  ctx.fillStyle = '#5a311e';
  ctx.beginPath();
  ctx.roundRect(x, y + 3, w, h, 16);
  ctx.fill();

  ctx.fillStyle = '#ffdf91';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, pt.x, y + h / 2);
  ctx.restore();
}

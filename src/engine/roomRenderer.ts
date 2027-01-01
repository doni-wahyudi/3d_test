import type { GameState, RoomObject, TimeBlock } from '../types/game';
import { ROOM_OBJECTS } from '../packs/jp/scenarios';
import { getIsoOrigin, gridToScreen, ROOM_SIZE, type IsoOrigin } from './isoMath';

export interface PlayerVisual {
  gx: number;
  gy: number;
  targetGx: number;
  targetGy: number;
  facingLeft: boolean;
  walkPhase: number;
  isMoving: boolean;
  bubbleText: string | null;
  bubbleTimer: number;
}

const INK = '#4a2e20';

function getTimePalette(block: TimeBlock) {
  switch (block) {
    case 'pagi':
      return {
        bgTop: '#efd0aa',
        bgBottom: '#dfba92',
        skyTop: '#9fd2e8',
        skyBottom: '#fce2b0',
        wallLeft: '#f5e4cb',
        wallRight: '#ebd4b5',
        tint: 'rgba(255, 226, 170, 0.08)',
        isNight: false,
      };
    case 'siang':
      return {
        bgTop: '#e6c39c',
        bgBottom: '#d6ae84',
        skyTop: '#7dc0e6',
        skyBottom: '#d7eff8',
        wallLeft: '#f8ebda',
        wallRight: '#eddbc2',
        tint: 'rgba(255, 255, 240, 0.03)',
        isNight: false,
      };
    case 'sore':
      return {
        bgTop: '#d7a27e',
        bgBottom: '#bd8566',
        skyTop: '#d7785b',
        skyBottom: '#f7c17c',
        wallLeft: '#efd2b4',
        wallRight: '#e3be9b',
        tint: 'rgba(244, 132, 72, 0.12)',
        isNight: false,
      };
    case 'malam':
      return {
        bgTop: '#6b5652',
        bgBottom: '#4b3b3d',
        skyTop: '#1f2d4d',
        skyBottom: '#3e537d',
        wallLeft: '#d5bea5',
        wallRight: '#c3aa8f',
        tint: 'rgba(30, 42, 74, 0.24)',
        isNight: true,
      };
  }
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  fill: string,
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

  // Left visible face (gy + d side)
  drawPoly(ctx, [t3, t2, p2, p3], leftColor, INK, lineWidth);
  // Right visible face (gx + w side)
  drawPoly(ctx, [t1, t2, p2, p1], rightColor, INK, lineWidth);
  // Top face
  drawPoly(ctx, [t0, t1, t2, t3], topColor, INK, lineWidth);
}

export function renderRoomScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  player: PlayerVisual,
  hoveredObjId: string | null,
  nearObjId: string | null,
  timeSec: number
): void {
  const palette = getTimePalette(state.timeBlock);
  const iso = getIsoOrigin(width, height);
  const wallH = iso.tileH * 3.15;

  // 1. Cozy gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle drop shadow underneath the floating isometric room
  const f0 = gridToScreen(0, 0, iso);
  const f1 = gridToScreen(ROOM_SIZE, 0, iso);
  const f2 = gridToScreen(ROOM_SIZE, ROOM_SIZE, iso);
  const f3 = gridToScreen(0, ROOM_SIZE, iso);

  ctx.save();
  ctx.fillStyle = 'rgba(65, 36, 22, 0.16)';
  ctx.beginPath();
  ctx.moveTo(f0.x, f0.y + 22);
  ctx.lineTo(f1.x + 10, f1.y + 26);
  ctx.lineTo(f2.x, f2.y + 34);
  ctx.lineTo(f3.x - 10, f3.y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Floor Slab (thickness + wooden base)
  const slabH = Math.max(10, iso.tileH * 0.34);
  drawPoly(
    ctx,
    [f3, f2, { x: f2.x, y: f2.y + slabH }, { x: f3.x, y: f3.y + slabH }],
    '#9d7556',
    INK,
    2.2
  );
  drawPoly(
    ctx,
    [f1, f2, { x: f2.x, y: f2.y + slabH }, { x: f1.x, y: f1.y + slabH }],
    '#825c42',
    INK,
    2.2
  );
  drawPoly(ctx, [f0, f1, f2, f3], '#d6b38b', INK, 2.2);

  // Wood floorboard plank lines
  ctx.save();
  ctx.strokeStyle = 'rgba(116, 76, 48, 0.32)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i < ROOM_SIZE * 2; i++) {
    const a = gridToScreen(i * 0.5, 0, iso);
    const b = gridToScreen(i * 0.5, ROOM_SIZE, iso);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // Woven Japanese Tatami Mat in the middle
  const tat0 = gridToScreen(1.2, 1.3, iso);
  const tat1 = gridToScreen(4.5, 1.3, iso);
  const tat2 = gridToScreen(4.5, 4.1, iso);
  const tat3 = gridToScreen(1.2, 4.1, iso);
  drawPoly(ctx, [tat0, tat1, tat2, tat3], '#c7ce9c', '#5b6645', 2);
  // Inner tatami weave border
  const tatIn0 = gridToScreen(1.38, 1.48, iso);
  const tatIn1 = gridToScreen(4.32, 1.48, iso);
  const tatIn2 = gridToScreen(4.32, 3.92, iso);
  const tatIn3 = gridToScreen(1.38, 3.92, iso);
  drawPoly(ctx, [tatIn0, tatIn1, tatIn2, tatIn3], '#d5dcae', '#7f8c5b', 1.2);

  // 3. Back Walls (Left wall along gx=0, Right wall along gy=0)
  const wTop0 = { x: f0.x, y: f0.y - wallH };
  const wTop1 = { x: f1.x, y: f1.y - wallH };
  const wTop3 = { x: f3.x, y: f3.y - wallH };

  // Left wall
  drawPoly(ctx, [wTop3, wTop0, f0, f3], palette.wallLeft, INK, 2.2);
  // Right wall
  drawPoly(ctx, [wTop0, wTop1, f1, f0], palette.wallRight, INK, 2.2);

  // Wooden wall baseboards & top trim
  const baseH = iso.tileH * 0.28;
  drawPoly(
    ctx,
    [{ x: f3.x, y: f3.y - baseH }, { x: f0.x, y: f0.y - baseH }, f0, f3],
    '#a77c58',
    INK,
    1.5
  );
  drawPoly(
    ctx,
    [{ x: f0.x, y: f0.y - baseH }, { x: f1.x, y: f1.y - baseH }, f1, f0],
    '#946a49',
    INK,
    1.5
  );

  // Outer wall thickness cap (gives cozy dollhouse cutaway look like reference!)
  const thick = 8;
  drawPoly(
    ctx,
    [
      { x: wTop3.x - thick, y: wTop3.y - thick * 0.4 },
      { x: wTop0.x, y: wTop0.y - thick * 0.7 },
      wTop0,
      wTop3,
    ],
    '#b8926d',
    INK,
    2
  );
  drawPoly(
    ctx,
    [
      { x: wTop0.x, y: wTop0.y - thick * 0.7 },
      { x: wTop1.x + thick, y: wTop1.y - thick * 0.4 },
      wTop1,
      wTop0,
    ],
    '#a37d5a',
    INK,
    2
  );

  // 4. Sliding Japanese Window on Left Wall (gx=0, gy: 1.1..2.9)
  drawWallWindow(ctx, iso, wallH, palette, state.weather === 'hujan', timeSec);

  // 5. Corkboard / Bill Board on Right Wall (gy=0, gx: 2.3..3.5)
  drawWallBoard(ctx, iso, wallH, hoveredObjId === 'board' || nearObjId === 'board');

  // Optional unlockable Tokyo/Hiragana Poster on Right Wall (gy=0, gx: 0.7..1.8)
  if (state.decorUnlocked.includes('poster')) {
    drawWallPoster(ctx, iso, wallH);
  }

  // 6. Tutorial glowing target or click target indicator
  if (state.tutorialStep === 0 && state.screen === 'playing') {
    const tutPos = gridToScreen(3.2, 3.0, iso);
    const pulse = 0.75 + Math.sin(timeSec * 5) * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 190, 64, ${pulse})`;
    ctx.fillStyle = `rgba(255, 214, 102, ${pulse * 0.28})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(tutPos.x, tutPos.y, iso.tileW * 0.34, iso.tileH * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (player.isMoving) {
    const tgt = gridToScreen(player.targetGx, player.targetGy, iso);
    const pulse = 0.55 + Math.sin(timeSec * 8) * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 194, 82, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tgt.x, tgt.y, iso.tileW * 0.24, iso.tileH * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Depth-Sorted Renderables (Furniture + Decor + Player)
  interface RenderItem {
    depth: number;
    draw: () => void;
  }

  const items: RenderItem[] = [];

  // Futon
  items.push({
    depth: 1 + 1 + 1.5,
    draw: () => drawFuton(ctx, iso, hoveredObjId === 'futon' || nearObjId === 'futon'),
  });

  // Desk & Laptop (+ optional Warm Lamp)
  items.push({
    depth: 4.1 + 0.7 + 1.3,
    draw: () =>
      drawDesk(
        ctx,
        iso,
        hoveredObjId === 'desk' || nearObjId === 'desk',
        state.decorUnlocked.includes('lamp'),
        palette.isNight,
        timeSec
      ),
  });

  // Mini Kitchen + Rice Cooker
  items.push({
    depth: 0.6 + 3.7 + 1.4,
    draw: () => drawKitchen(ctx, iso, hoveredObjId === 'kitchen' || nearObjId === 'kitchen', timeSec),
  });

  // Red Suitcase & Cardboard Box (authentic newly-arrived vibe!)
  items.push({
    depth: 2.3 + 5.1,
    draw: () => drawSuitcaseAndBox(ctx, iso),
  });

  // Optional Monstera Plant decor
  if (state.decorUnlocked.includes('plant')) {
    items.push({
      depth: 5.2 + 2.4,
      draw: () => drawMonsteraPlant(ctx, iso, timeSec),
    });
  }

  // Front Door / Genkan
  items.push({
    depth: 4.9 + 4.3 + 1.0,
    draw: () => drawDoor(ctx, iso, wallH, hoveredObjId === 'door' || nearObjId === 'door'),
  });

  // Player Character (Raka)
  items.push({
    depth: player.gx + player.gy + 0.45,
    draw: () => drawProtagonist(ctx, iso, player, timeSec),
  });

  items.sort((a, b) => a.depth - b.depth);
  items.forEach((it) => it.draw());

  // 8. Ambient time-of-day wash
  ctx.fillStyle = palette.tint;
  ctx.fillRect(0, 0, width, height);

  // Warm lamp light cone at night
  if (palette.isNight && state.decorUnlocked.includes('lamp')) {
    const lampPt = gridToScreen(4.3, 1.0, iso);
    const rg = ctx.createRadialGradient(lampPt.x, lampPt.y - 36, 8, lampPt.x, lampPt.y - 20, iso.tileW * 2.4);
    rg.addColorStop(0, 'rgba(255, 206, 112, 0.35)');
    rg.addColorStop(1, 'rgba(255, 206, 112, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, width, height);
  }

  // 9. Floating Interaction Label on Hovered or Nearby Object (hide briefly while player speaks to avoid overlap)
  const activeId = hoveredObjId || nearObjId;
  if (activeId && state.screen === 'playing' && (!player.bubbleText || player.bubbleTimer <= 0 || hoveredObjId)) {
    const obj = ROOM_OBJECTS.find((o) => o.id === activeId);
    if (obj) {
      drawObjectTooltip(ctx, iso, obj);
    }
  }
}

function drawWallWindow(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  wallH: number,
  palette: ReturnType<typeof getTimePalette>,
  isRaining: boolean,
  timeSec: number
): void {
  const b0 = gridToScreen(0, 1.2, iso);
  const b1 = gridToScreen(0, 3.0, iso);
  const botOff = wallH * 0.34;
  const topOff = wallH * 0.84;

  const p0 = { x: b0.x, y: b0.y - topOff };
  const p1 = { x: b1.x, y: b1.y - topOff };
  const p2 = { x: b1.x, y: b1.y - botOff };
  const p3 = { x: b0.x, y: b0.y - botOff };

  // Sky gradient inside window
  const sGrad = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  if (isRaining && !palette.isNight) {
    sGrad.addColorStop(0, '#6c8094');
    sGrad.addColorStop(1, '#9fb0bd');
  } else {
    sGrad.addColorStop(0, palette.skyTop);
    sGrad.addColorStop(1, palette.skyBottom);
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = sGrad;
  ctx.fill();
  ctx.clip();

  // Distant Tokyo rooftops silhouette
  ctx.fillStyle = palette.isNight ? '#21293d' : isRaining ? '#626f7a' : '#b89485';
  const midY = (p2.y + p3.y) * 0.5 - 6;
  ctx.fillRect(p1.x - 10, midY, Math.abs(p0.x - p1.x) + 20, 40);

  if (isRaining) {
    // Cozy diagonal falling raindrops outside the window
    ctx.strokeStyle = 'rgba(225, 240, 255, 0.72)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) {
      const progress = (timeSec * 1.9 + i * 0.23) % 1;
      const rx = p1.x + ((i * 19) % Math.max(40, Math.abs(p0.x - p1.x)));
      const ry = p0.y - 10 + progress * (Math.abs(p2.y - p0.y) + 30);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 11);
      ctx.stroke();
    }
  } else if (palette.isNight) {
    // Twinkling stars
    ctx.fillStyle = '#fff5cc';
    for (let i = 0; i < 6; i++) {
      const sx = p1.x + (p0.x - p1.x) * (0.18 + i * 0.14);
      const sy = p1.y + (p0.y - p1.y) * (0.18 + i * 0.14) + 12 + (i % 2) * 14;
      const r = 1.3 + Math.sin(timeSec * 3 + i) * 0.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Soft sun / cloud
    ctx.fillStyle = 'rgba(255, 250, 232, 0.8)';
    const cx = (p0.x + p1.x) * 0.5 + Math.sin(timeSec * 0.3) * 6;
    const cy = (p0.y + p1.y) * 0.5 + 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.arc(cx + 10, cy + 2, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Wooden window frame & center sash
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.stroke();

  const midTop = { x: (p0.x + p1.x) * 0.5, y: (p0.y + p1.y) * 0.5 };
  const midBot = { x: (p2.x + p3.x) * 0.5, y: (p2.y + p3.y) * 0.5 };
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(midTop.x, midTop.y);
  ctx.lineTo(midBot.x, midBot.y);
  ctx.stroke();
}

function drawWallBoard(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number, highlight: boolean): void {
  const b0 = gridToScreen(2.2, 0.04, iso);
  const b1 = gridToScreen(3.55, 0.04, iso);
  const botOff = wallH * 0.38;
  const topOff = wallH * 0.78;
  const pts = [
    { x: b0.x, y: b0.y - topOff },
    { x: b1.x, y: b1.y - topOff },
    { x: b1.x, y: b1.y - botOff },
    { x: b0.x, y: b0.y - botOff },
  ];
  drawPoly(ctx, pts, highlight ? '#d9a468' : '#c6925c', highlight ? '#ffbe52' : INK, highlight ? 3 : 2.2);

  // Two small pinned papers (bill + vocab note)
  const midX = (b0.x + b1.x) * 0.5;
  const midY = (b0.y + b1.y) * 0.5 - (botOff + topOff) * 0.5;
  ctx.fillStyle = '#fff9ec';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(midX - 18, midY - 12, 16, 19);
  ctx.strokeRect(midX - 18, midY - 12, 16, 19);
  // Red stamp on rent paper
  ctx.fillStyle = '#d14b3c';
  ctx.beginPath();
  ctx.arc(midX - 10, midY - 2, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dff0dc';
  ctx.fillRect(midX + 3, midY - 6, 15, 16);
  ctx.strokeRect(midX + 3, midY - 6, 15, 16);
}

function drawWallPoster(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number): void {
  const b0 = gridToScreen(0.65, 0.04, iso);
  const b1 = gridToScreen(1.7, 0.04, iso);
  const botOff = wallH * 0.36;
  const topOff = wallH * 0.78;
  drawPoly(
    ctx,
    [
      { x: b0.x, y: b0.y - topOff },
      { x: b1.x, y: b1.y - topOff },
      { x: b1.x, y: b1.y - botOff },
      { x: b0.x, y: b0.y - botOff },
    ],
    '#fff4dd',
    INK,
    1.8
  );
  // Little Mount Fuji motif on poster
  const cx = (b0.x + b1.x) * 0.5;
  const cy = (b0.y + b1.y) * 0.5 - (botOff + topOff) * 0.5;
  ctx.fillStyle = '#4a6e8a';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy + 10);
  ctx.lineTo(cx, cy - 8);
  ctx.lineTo(cx + 12, cy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0634c';
  ctx.beginPath();
  ctx.arc(cx + 6, cy - 9, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFuton(ctx: CanvasRenderingContext2D, iso: IsoOrigin, highlight: boolean): void {
  const h = Math.max(10, iso.tileH * 0.28);
  drawIsoBox(ctx, iso, 0.85, 0.75, 2.0, 1.3, h, '#fbf4e6', '#e7dbc6', '#d8c8af', highlight ? 2.8 : 2);
  // Cozy sage-teal blanket covering lower 2/3 of futon
  drawIsoBox(ctx, iso, 1.45, 0.78, 1.38, 1.24, h + 4, '#568d77', '#3f6e5c', '#355c4c', 1.8);
  // Soft cream pillow
  drawIsoBox(ctx, iso, 0.96, 1.0, 0.45, 0.82, h + 7, '#fffdf8', '#eadcc6', '#dfd0b8', 1.6);
}

function drawDesk(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  highlight: boolean,
  hasLamp: boolean,
  isNight: boolean,
  timeSec: number
): void {
  const deskH = iso.tileH * 0.72;
  // Legs
  drawIsoBox(ctx, iso, 4.05, 0.55, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 5.42, 0.55, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 4.05, 1.42, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 5.42, 1.42, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);

  // Tabletop
  const topOrigin = { ...iso, originY: iso.originY - deskH };
  drawIsoBox(
    ctx,
    topOrigin,
    4.0,
    0.5,
    1.62,
    1.1,
    8,
    highlight ? '#e8ba82' : '#d5a06b',
    '#b8814f',
    '#9e6a3c',
    highlight ? 2.8 : 2
  );

  // Laptop base + open screen
  const lapIso = { ...iso, originY: iso.originY - deskH - 8 };
  drawIsoBox(ctx, lapIso, 4.5, 0.82, 0.56, 0.45, 4, '#6b7582', '#525b66', '#404852', 1.4);
  const s0 = gridToScreen(4.52, 0.82, lapIso);
  const s1 = gridToScreen(5.04, 0.82, lapIso);
  const scrH = iso.tileH * 0.48;
  drawPoly(
    ctx,
    [
      { x: s0.x, y: s0.y - scrH },
      { x: s1.x, y: s1.y - scrH },
      s1,
      s0,
    ],
    isNight ? '#a7d8f0' : '#d5ecf7',
    INK,
    1.6
  );

  // Study notebook on desk
  drawIsoBox(ctx, lapIso, 5.15, 0.95, 0.32, 0.38, 3, '#ffdf91', '#e0ba67', '#c9a04d', 1.3);

  // Optional Warm Desk Lamp
  if (hasLamp) {
    const lp = gridToScreen(4.2, 0.72, lapIso);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y);
    ctx.lineTo(lp.x - 4, lp.y - 18);
    ctx.lineTo(lp.x + 5, lp.y - 24);
    ctx.stroke();

    const glow = 0.85 + Math.sin(timeSec * 4) * 0.15;
    ctx.fillStyle = `rgba(255, 206, 92, ${glow})`;
    ctx.beginPath();
    ctx.arc(lp.x + 5, lp.y - 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawKitchen(ctx: CanvasRenderingContext2D, iso: IsoOrigin, highlight: boolean, timeSec: number): void {
  const counterH = iso.tileH * 0.88;
  drawIsoBox(
    ctx,
    iso,
    0.45,
    3.55,
    1.1,
    1.65,
    counterH,
    highlight ? '#f8ecd4' : '#ede0ca',
    '#cbb392',
    '#b59976',
    highlight ? 2.8 : 2
  );

  // Rice Cooker on counter
  const rcIso = { ...iso, originY: iso.originY - counterH };
  drawIsoBox(ctx, rcIso, 0.7, 3.85, 0.56, 0.56, 16, '#fff8ef', '#e3d8ca', '#d1c3b2', 1.6);

  // Rising warm steam wisps
  const st = gridToScreen(0.98, 4.13, rcIso);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.72)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const phase = (timeSec * 1.4 + i * 0.5) % 1;
    const yOff = 18 + phase * 18;
    const xOff = Math.sin(timeSec * 3 + i * 2) * 3 + (i === 0 ? -4 : 4);
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath();
    ctx.moveTo(st.x + xOff, st.y - yOff);
    ctx.lineTo(st.x + xOff + 2, st.y - yOff - 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSuitcaseAndBox(ctx: CanvasRenderingContext2D, iso: IsoOrigin): void {
  // Cardboard moving box
  drawIsoBox(ctx, iso, 1.5, 4.9, 0.7, 0.65, 22, '#d8aa72', '#bd8c55', '#a67642', 1.8);
  // Red travel suitcase (classic merantau detail!)
  drawIsoBox(ctx, iso, 2.35, 5.0, 0.8, 0.45, 26, '#cf5946', '#b34332', '#943526', 1.8);
}

function drawMonsteraPlant(ctx: CanvasRenderingContext2D, iso: IsoOrigin, timeSec: number): void {
  drawIsoBox(ctx, iso, 5.0, 2.1, 0.48, 0.48, 16, '#c8734d', '#b05d3a', '#964a2b', 1.6);
  const top = gridToScreen(5.24, 2.34, iso);
  const sway = Math.sin(timeSec * 2) * 2;
  ctx.fillStyle = '#3f835a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  const leaves = [
    { dx: -10 + sway, dy: -26, r: 9 },
    { dx: 8 + sway, dy: -29, r: 10 },
    { dx: 0 + sway, dy: -36, r: 9 },
  ];
  leaves.forEach((l) => {
    ctx.beginPath();
    ctx.ellipse(top.x + l.dx, top.y + l.dy, l.r, l.r * 0.65, l.dx * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

function drawDoor(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number, highlight: boolean): void {
  // Welcome mat on genkan floor
  const m0 = gridToScreen(4.65, 4.05, iso);
  const m1 = gridToScreen(5.75, 4.05, iso);
  const m2 = gridToScreen(5.75, 5.2, iso);
  const m3 = gridToScreen(4.65, 5.2, iso);
  drawPoly(ctx, [m0, m1, m2, m3], highlight ? '#f2cf8d' : '#a88464', INK, 1.8);

  // Door threshold frame on front-right edge
  const d0 = gridToScreen(5.82, 4.0, iso);
  const d1 = gridToScreen(5.82, 5.25, iso);
  const dh = wallH * 0.72;
  drawPoly(
    ctx,
    [
      { x: d0.x, y: d0.y - dh },
      { x: d1.x, y: d1.y - dh },
      d1,
      d0,
    ],
    highlight ? '#7294a8' : '#58788c',
    highlight ? '#ffbe52' : INK,
    highlight ? 3 : 2.2
  );
  // Door knob
  const knob = { x: (d0.x + d1.x) * 0.5 + 4, y: (d0.y + d1.y) * 0.5 - dh * 0.45 };
  ctx.fillStyle = '#ffcf6b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(knob.x, knob.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawProtagonist(ctx: CanvasRenderingContext2D, iso: IsoOrigin, p: PlayerVisual, timeSec: number): void {
  const pos = gridToScreen(p.gx, p.gy, iso);
  const scale = Math.max(0.75, Math.min(1.15, iso.tileW / 92));
  const bob = p.isMoving ? Math.abs(Math.sin(p.walkPhase * 10)) * 5 : Math.sin(timeSec * 3) * 1.4;
  const legSwing = p.isMoving ? Math.sin(p.walkPhase * 10) * 5 : 0;

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(74, 46, 32, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Legs (warm navy trousers + sneakers)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#3c4d66';
  ctx.beginPath();
  ctx.roundRect(-9, -20 + legSwing * 0.4, 7, 18, 3);
  ctx.roundRect(2, -20 - legSwing * 0.4, 7, 18, 3);
  ctx.fill();
  ctx.stroke();

  // Torso (cozy terracotta-olive casual jacket over cream shirt)
  ctx.fillStyle = '#3d7362';
  ctx.beginPath();
  ctx.roundRect(-13, -44, 26, 27, 9);
  ctx.fill();
  ctx.stroke();

  // Inner cream shirt V
  ctx.fillStyle = '#fff5e4';
  ctx.beginPath();
  ctx.moveTo(-4, -43);
  ctx.lineTo(4, -43);
  ctx.lineTo(0, -31);
  ctx.closePath();
  ctx.fill();

  // Head (warm skin tone + friendly hand-drawn look)
  ctx.fillStyle = '#f2c79d';
  ctx.beginPath();
  ctx.arc(0, -56, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair (neat short dark brown hair)
  ctx.fillStyle = '#3d251b';
  ctx.beginPath();
  ctx.arc(0, -60, 15.5, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(13, -55);
  ctx.quadraticCurveTo(4, -63, -4, -56);
  ctx.quadraticCurveTo(-10, -61, -14, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes (shifted slightly toward facing direction + occasional blink)
  const dir = p.facingLeft ? -2.5 : 2.5;
  const blink = Math.sin(timeSec * 0.9) > 0.97;
  ctx.fillStyle = INK;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(-6 + dir, -54);
    ctx.lineTo(-2 + dir, -54);
    ctx.moveTo(2 + dir, -54);
    ctx.lineTo(6 + dir, -54);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-4.5 + dir, -54, 1.9, 0, Math.PI * 2);
    ctx.arc(4.5 + dir, -54, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle smile
  ctx.beginPath();
  ctx.arc(dir, -50, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Floating speech/thought bubble if active
  if (p.bubbleText && p.bubbleTimer > 0) {
    ctx.font = '700 12px "Nunito", ui-rounded, system-ui, sans-serif';
    const textW = ctx.measureText(p.bubbleText).width;
    const bw = textW + 20;
    const bh = 28;
    ctx.fillStyle = '#fffdf6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -104, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.bubbleText, 0, -90);
  }

  ctx.restore();
}

function drawObjectTooltip(ctx: CanvasRenderingContext2D, iso: IsoOrigin, obj: RoomObject): void {
  const pt = gridToScreen(obj.gridX + obj.width * 0.5, obj.gridY + obj.depth * 0.5, iso);
  const label = `${obj.icon} ${obj.actionLabel}`;
  ctx.save();
  ctx.font = '700 13px "Nunito", ui-rounded, system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  const padX = 14;
  const w = tw + padX * 2;
  const h = 32;
  const x = pt.x - w / 2;
  const y = pt.y - 68;

  // Solid drop shadow matching reference pill aesthetic
  ctx.fillStyle = '#5a311e';
  ctx.beginPath();
  ctx.roundRect(x, y + 3, w, h, 16);
  ctx.fill();

  ctx.fillStyle = '#fff7e6';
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

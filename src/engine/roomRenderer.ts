import type { GameState, RoomObject, TimeBlock } from '../types/game';
import { ROOM_OBJECTS } from '../packs/jp/scenarios';
import { getOutfitById } from '../packs/jp/cozyLife';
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

function getTimePalette(block: TimeBlock, isRaining: boolean) {
  switch (block) {
    case 'pagi':
      return {
        bgTop: isRaining ? '#c8b4a1' : '#f1d4b0',
        bgBottom: isRaining ? '#ad9886' : '#dfba91',
        skyTop: isRaining ? '#6e8194' : '#96cde6',
        skyBottom: isRaining ? '#a2b2bf' : '#fce4b3',
        wallLeft: isRaining ? '#e6d8c5' : '#f7e8d2',
        wallRight: isRaining ? '#d9c7b0' : '#ecd6b8',
        sunbeam: isRaining ? 'rgba(205, 224, 240, 0.08)' : 'rgba(255, 232, 168, 0.24)',
        tint: isRaining ? 'rgba(72, 92, 118, 0.12)' : 'rgba(255, 224, 168, 0.07)',
        isNight: false,
      };
    case 'siang':
      return {
        bgTop: isRaining ? '#bfa998' : '#e8c7a0',
        bgBottom: isRaining ? '#a58e7e' : '#d5ac80',
        skyTop: isRaining ? '#65798c' : '#76bce3',
        skyBottom: isRaining ? '#96a8b8' : '#daf0f8',
        wallLeft: isRaining ? '#e4d6c4' : '#f9eddc',
        wallRight: isRaining ? '#d6c5af' : '#eedcc4',
        sunbeam: isRaining ? 'rgba(198, 218, 236, 0.08)' : 'rgba(255, 248, 210, 0.20)',
        tint: isRaining ? 'rgba(64, 84, 110, 0.14)' : 'rgba(255, 252, 235, 0.02)',
        isNight: false,
      };
    case 'sore':
      return {
        bgTop: isRaining ? '#a4877d' : '#d9a17c',
        bgBottom: isRaining ? '#886e66' : '#ba8060',
        skyTop: isRaining ? '#586778' : '#d67356',
        skyBottom: isRaining ? '#8793a1' : '#f9c27d',
        wallLeft: isRaining ? '#d8c5b4' : '#f2d3b3',
        wallRight: isRaining ? '#c8b29f' : '#e5be98',
        sunbeam: isRaining ? 'rgba(190, 200, 214, 0.08)' : 'rgba(255, 174, 96, 0.28)',
        tint: isRaining ? 'rgba(64, 72, 92, 0.16)' : 'rgba(242, 128, 68, 0.12)',
        isNight: false,
      };
    case 'malam':
      return {
        bgTop: '#64504e',
        bgBottom: '#433437',
        skyTop: '#1b2745',
        skyBottom: '#394f7a',
        wallLeft: '#d5bea6',
        wallRight: '#c3aa90',
        sunbeam: 'rgba(148, 178, 224, 0.12)',
        tint: 'rgba(26, 36, 68, 0.26)',
        isNight: true,
      };
  }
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
  const isRaining = state.weather === 'hujan';
  const palette = getTimePalette(state.timeBlock, isRaining);
  const iso = getIsoOrigin(width, height);
  const wallH = iso.tileH * 3.2;

  // 1. Warm storybook backdrop with soft radial vignette
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.2,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  vig.addColorStop(0, 'rgba(255, 248, 232, 0.08)');
  vig.addColorStop(1, 'rgba(62, 34, 18, 0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  const f0 = gridToScreen(0, 0, iso);
  const f1 = gridToScreen(ROOM_SIZE, 0, iso);
  const f2 = gridToScreen(ROOM_SIZE, ROOM_SIZE, iso);
  const f3 = gridToScreen(0, ROOM_SIZE, iso);

  // Soft floating dollhouse shadow underneath room slab
  ctx.save();
  ctx.fillStyle = 'rgba(58, 32, 18, 0.18)';
  ctx.beginPath();
  ctx.moveTo(f0.x, f0.y + 24);
  ctx.lineTo(f1.x + 14, f1.y + 30);
  ctx.lineTo(f2.x, f2.y + 38);
  ctx.lineTo(f3.x - 14, f3.y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 2. Wooden Floor Slab & Textured Planks
  const slabH = Math.max(11, iso.tileH * 0.36);
  drawPoly(
    ctx,
    [f3, f2, { x: f2.x, y: f2.y + slabH }, { x: f3.x, y: f3.y + slabH }],
    '#9d7353',
    INK,
    2.2
  );
  drawPoly(
    ctx,
    [f1, f2, { x: f2.x, y: f2.y + slabH }, { x: f1.x, y: f1.y + slabH }],
    '#80593f',
    INK,
    2.2
  );
  drawPoly(ctx, [f0, f1, f2, f3], '#d8b48a', INK, 2.2);

  // Alternating wood floorboards with subtle plank seams
  ctx.save();
  for (let i = 0; i < ROOM_SIZE * 2; i++) {
    if (i % 2 === 0) {
      const pA = gridToScreen(i * 0.5, 0, iso);
      const pB = gridToScreen((i + 1) * 0.5, 0, iso);
      const pC = gridToScreen((i + 1) * 0.5, ROOM_SIZE, iso);
      const pD = gridToScreen(i * 0.5, ROOM_SIZE, iso);
      drawPoly(ctx, [pA, pB, pC, pD], 'rgba(182, 134, 86, 0.14)', 'transparent', 0);
    }
    const a = gridToScreen(i * 0.5, 0, iso);
    const b = gridToScreen(i * 0.5, ROOM_SIZE, iso);
    ctx.strokeStyle = 'rgba(108, 68, 42, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // Authentic Woven Japanese Tatami Panels (with dark sage brocade borders)
  drawTatamiArea(ctx, iso);

  // 3. Back Walls with Japanese wooden timber beams (Hashira) & soft AO crease
  const wTop0 = { x: f0.x, y: f0.y - wallH };
  const wTop1 = { x: f1.x, y: f1.y - wallH };
  const wTop3 = { x: f3.x, y: f3.y - wallH };

  const leftGrad = ctx.createLinearGradient(wTop3.x, wTop3.y, f0.x, f0.y);
  leftGrad.addColorStop(0, palette.wallLeft);
  leftGrad.addColorStop(1, '#e8d2b4');
  drawPoly(ctx, [wTop3, wTop0, f0, f3], leftGrad, INK, 2.2);

  const rightGrad = ctx.createLinearGradient(wTop0.x, wTop0.y, f1.x, f1.y);
  rightGrad.addColorStop(0, palette.wallRight);
  rightGrad.addColorStop(1, '#dec5a4');
  drawPoly(ctx, [wTop0, wTop1, f1, f0], rightGrad, INK, 2.2);

  // Subtle floor-wall ambient occlusion shadow along back edges
  const ao1 = gridToScreen(0, ROOM_SIZE, iso);
  const ao2 = gridToScreen(0.32, ROOM_SIZE, iso);
  const ao3 = gridToScreen(0.32, 0.32, iso);
  const ao4 = gridToScreen(ROOM_SIZE, 0.32, iso);
  const ao5 = gridToScreen(ROOM_SIZE, 0, iso);
  drawPoly(ctx, [f0, ao1, ao2, ao3], 'rgba(74, 46, 32, 0.11)', 'transparent', 0);
  drawPoly(ctx, [f0, ao5, ao4, ao3], 'rgba(74, 46, 32, 0.13)', 'transparent', 0);

  // Wooden baseboards + horizontal Nageshi rail + corner timber pillar
  const baseH = iso.tileH * 0.28;
  drawPoly(ctx, [{ x: f3.x, y: f3.y - baseH }, { x: f0.x, y: f0.y - baseH }, f0, f3], '#a77b56', INK, 1.5);
  drawPoly(ctx, [{ x: f0.x, y: f0.y - baseH }, { x: f1.x, y: f1.y - baseH }, f1, f0], '#916746', INK, 1.5);

  const railOff = wallH * 0.88;
  drawPoly(
    ctx,
    [
      { x: f3.x, y: f3.y - railOff - 6 },
      { x: f0.x, y: f0.y - railOff - 6 },
      { x: f0.x, y: f0.y - railOff },
      { x: f3.x, y: f3.y - railOff },
    ],
    '#a77b56',
    INK,
    1.3
  );
  drawPoly(
    ctx,
    [
      { x: f0.x, y: f0.y - railOff - 6 },
      { x: f1.x, y: f1.y - railOff - 6 },
      { x: f1.x, y: f1.y - railOff },
      { x: f0.x, y: f0.y - railOff },
    ],
    '#916746',
    INK,
    1.3
  );

  // Corner timber pillar (center seam)
  ctx.fillStyle = '#996e4c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(f0.x - 4, wTop0.y, 8, wallH);
  ctx.strokeRect(f0.x - 4, wTop0.y, 8, wallH);

  // Outer dollhouse wall thickness cap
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

  // 4. Sliding Japanese Window with Sheer Curtains + Wall AC Unit on Left Wall
  drawWallWindow(ctx, iso, wallH, palette, isRaining, timeSec);
  drawWallAC(ctx, iso, wallH, state.day >= 2);

  // 5. Right Wall Props: Corkboard, Hanging Mini Shelf, Optional Tokyo Poster
  drawWallBoard(ctx, iso, wallH, hoveredObjId === 'board' || nearObjId === 'board');
  drawWallShelf(ctx, iso, wallH);
  if (state.decorUnlocked.includes('poster')) {
    drawWallPoster(ctx, iso, wallH);
  }

  // Kitchen tiled backsplash on lower-left wall
  drawKitchenBacksplash(ctx, iso, wallH);

  // 6. Diagonal Sunlight Shaft across floor from the window!
  if (!isRaining) {
    const winFloorA = gridToScreen(0.05, 1.25, iso);
    const winFloorB = gridToScreen(0.05, 2.95, iso);
    const beamEndA = gridToScreen(2.9, 1.9, iso);
    const beamEndB = gridToScreen(2.9, 3.8, iso);
    drawPoly(ctx, [winFloorA, winFloorB, beamEndB, beamEndA], palette.sunbeam, 'transparent', 0);
  }

  // 7. Tutorial glowing target or click target indicator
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

  // 8. Depth-Sorted Renderables (Furniture + Decor + Player)
  interface RenderItem {
    depth: number;
    draw: () => void;
  }

  const items: RenderItem[] = [];

  // Zabuton floor cushion beside the desk
  items.push({
    depth: 4.1 + 1.85,
    draw: () => drawZabuton(ctx, iso),
  });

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

  // Red Suitcase & Cardboard Box
  items.push({
    depth: 2.3 + 5.1,
    draw: () => drawSuitcaseAndBox(ctx, iso),
  });

  // Optional Woven Rug on tatami floor (from Toko Furnitur Sakura)
  if (state.decorUnlocked.includes('rug')) {
    items.push({
      depth: 2.0,
      draw: () => {
        const r0 = gridToScreen(1.85, 2.25, iso);
        const r1 = gridToScreen(3.75, 2.25, iso);
        const r2 = gridToScreen(3.75, 3.65, iso);
        const r3 = gridToScreen(1.85, 3.65, iso);
        drawPoly(ctx, [r0, r1, r2, r3], '#e8b996', '#b86c4d', 2);
        const ri0 = gridToScreen(2.05, 2.42, iso);
        const ri1 = gridToScreen(3.55, 2.42, iso);
        const ri2 = gridToScreen(3.55, 3.48, iso);
        const ri3 = gridToScreen(2.05, 3.48, iso);
        drawPoly(ctx, [ri0, ri1, ri2, ri3], '#f7e5cf', '#c97b58', 1.2);
      },
    });
  }

  // Optional Oak Bookshelf against back wall (from Toko Furnitur Sakura)
  if (state.decorUnlocked.includes('bookshelf')) {
    items.push({
      depth: 2.95 + 0.55 + 0.9,
      draw: () => {
        drawIsoBox(ctx, iso, 2.75, 0.35, 0.95, 0.45, 42, '#c99762', '#a87848', '#8c6137', 1.8);
        const topIso = { ...iso, originY: iso.originY - 42 };
        ['#cf5843', '#4c8cb8', '#68a363', '#e5b342'].forEach((c, i) => {
          drawIsoBox(ctx, topIso, 2.82 + i * 0.2, 0.44, 0.16, 0.28, 7, c, c, '#4a2e20', 1.1);
        });
      },
    });
  }

  // Optional Low Japanese Chabudai Table + Teapot (from Toko Furnitur Sakura)
  if (state.decorUnlocked.includes('lowtable')) {
    items.push({
      depth: 2.7 + 2.85 + 0.9,
      draw: () => {
        drawIsoBox(ctx, iso, 2.45, 2.65, 0.95, 0.72, 13, '#d9aa73', '#b3824d', '#94683b', 1.6);
        const tIso = { ...iso, originY: iso.originY - 13 };
        const tp = gridToScreen(2.92, 3.0, tIso);
        ctx.fillStyle = '#5f8a6e';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y - 4, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
    });
  }

  // Optional Monstera Plant decor
  if (state.decorUnlocked.includes('plant')) {
    items.push({
      depth: 5.2 + 2.4,
      draw: () => drawMonsteraPlant(ctx, iso, timeSec),
    });
  }

  // Optional Wooden Wall Clock on right wall (from Toko Furnitur)
  if (state.decorUnlocked.includes('wall_clock')) {
    items.push({
      depth: 0.4,
      draw: () => {
        const cp = gridToScreen(3.95, 0.05, iso);
        const cy = cp.y - wallH * 0.72;
        ctx.save();
        ctx.fillStyle = '#fffaf0';
        ctx.strokeStyle = '#8c5a37';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cp.x, cy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cp.x, cy);
        ctx.lineTo(cp.x, cy - 6);
        ctx.moveTo(cp.x, cy);
        ctx.lineTo(cp.x + 5, cy + 2);
        ctx.stroke();
        ctx.restore();
      },
    });
  }

  // Optional Twin Zabuton Floor Cushions (from Toko Furnitur)
  if (state.decorUnlocked.includes('cushion_set')) {
    items.push({
      depth: 2.35 + 3.55,
      draw: () => {
        drawIsoBox(ctx, iso, 2.0, 3.45, 0.52, 0.52, 5, '#d97b62', '#bd6148', '#9c4c36', 1.4);
        drawIsoBox(ctx, iso, 3.35, 2.45, 0.52, 0.52, 5, '#5b968a', '#467a70', '#366159', 1.4);
      },
    });
  }

  // Optional Air Purifier & Humidifier (from Toko Furnitur)
  if (state.decorUnlocked.includes('air_purifier')) {
    items.push({
      depth: 0.65 + 2.65 + 0.5,
      draw: () => {
        drawIsoBox(ctx, iso, 0.55, 2.45, 0.48, 0.48, 28, '#ffffff', '#e6eef5', '#ccd8e3', 1.5);
        const led = gridToScreen(0.92, 2.75, { ...iso, originY: iso.originY - 22 });
        ctx.fillStyle = '#5cd1ff';
        ctx.beginPath();
        ctx.arc(led.x, led.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      },
    });
  }

  // Optional Mini Sakura Bonsai on study desk corner (from Toko Furnitur)
  if (state.decorUnlocked.includes('bonsai')) {
    items.push({
      depth: 4.5 + 1.0 + 1.35,
      draw: () => {
        const bIso = { ...iso, originY: iso.originY - 24 };
        drawIsoBox(ctx, bIso, 4.92, 0.92, 0.34, 0.34, 8, '#8c5338', '#734029', '#59301e', 1.2);
        const bp = gridToScreen(5.08, 1.08, { ...bIso, originY: bIso.originY - 9 });
        ctx.fillStyle = '#f5a9bc';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(bp.x, bp.y - 6, 7.5, 0, Math.PI * 2);
        ctx.arc(bp.x - 5, bp.y - 3, 5.2, 0, Math.PI * 2);
        ctx.arc(bp.x + 5, bp.y - 4, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
    });
  }

  // Optional Japanese Rice Cooker (炊飯器) on kitchen counter (from Toko Elektronik)
  if (state.gadgetsUnlocked.includes('rice_cooker')) {
    items.push({
      depth: 0.7 + 4.35 + 1.5,
      draw: () => {
        const rIso = { ...iso, originY: iso.originY - 26 };
        drawIsoBox(ctx, rIso, 0.78, 4.32, 0.44, 0.44, 11, '#fffdf8', '#e8dfd3', '#d4c9ba', 1.4);
        const rp = gridToScreen(1.0, 4.55, { ...rIso, originY: rIso.originY - 12 });
        ctx.fillStyle = '#e0634c';
        ctx.beginPath();
        ctx.arc(rp.x + 3, rp.y + 4, 2, 0, Math.PI * 2);
        ctx.fill();
      },
    });
  }

  // Optional Cozy Mini Room Heater near futon (from Toko Elektronik)
  if (state.gadgetsUnlocked.includes('heater')) {
    items.push({
      depth: 1.55 + 2.55,
      draw: () => {
        drawIsoBox(ctx, iso, 1.35, 2.35, 0.44, 0.36, 17, '#f5efe4', '#dfd3c0', '#c7b8a3', 1.5);
        const hp = gridToScreen(1.62, 2.66, { ...iso, originY: iso.originY - 9 });
        const glow = 0.7 + Math.sin(timeSec * 5) * 0.25;
        ctx.fillStyle = `rgba(255, 134, 64, ${glow})`;
        ctx.fillRect(hp.x - 5, hp.y - 4, 10, 6);
      },
    });
  }

  // Front Door / Genkan + Shoes & Umbrella
  items.push({
    depth: 4.9 + 4.3 + 1.0,
    draw: () => drawDoor(ctx, iso, wallH, hoveredObjId === 'door' || nearObjId === 'door'),
  });

  // Player Character (Raka)
  items.push({
    depth: player.gx + player.gy + 0.45,
    draw: () => drawProtagonist(ctx, iso, player, timeSec, state.equippedOutfit),
  });

  items.sort((a, b) => a.depth - b.depth);
  items.forEach((it) => it.draw());

  // 9. Floating Cozy Dust Motes in sunlight (or soft firefly warmth at night)
  if (!isRaining) {
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const mPos = gridToScreen(1.4 + ((i * 0.73) % 3.1), 1.6 + ((i * 0.59) % 2.4), iso);
      const driftX = Math.sin(timeSec * 0.7 + i * 1.4) * 9;
      const driftY = Math.cos(timeSec * 0.5 + i * 2.1) * 7 - 28 - (i % 3) * 14;
      const alpha = 0.25 + Math.sin(timeSec * 1.6 + i) * 0.18;
      ctx.fillStyle = palette.isNight
        ? `rgba(255, 224, 150, ${alpha * 0.6})`
        : `rgba(255, 248, 214, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mPos.x + driftX, mPos.y + driftY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 10. Ambient time-of-day wash & warm lamp glow
  ctx.fillStyle = palette.tint;
  ctx.fillRect(0, 0, width, height);

  if (palette.isNight && state.decorUnlocked.includes('lamp')) {
    const lampPt = gridToScreen(4.3, 1.0, iso);
    const rg = ctx.createRadialGradient(lampPt.x, lampPt.y - 36, 8, lampPt.x, lampPt.y - 20, iso.tileW * 2.6);
    rg.addColorStop(0, 'rgba(255, 206, 112, 0.38)');
    rg.addColorStop(1, 'rgba(255, 206, 112, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, width, height);
  }

  // 11. Floating Interaction Label on Hovered or Nearby Object
  const activeId = hoveredObjId || nearObjId;
  if (activeId && state.screen === 'playing' && (!player.bubbleText || player.bubbleTimer <= 0 || hoveredObjId)) {
    const obj = ROOM_OBJECTS.find((o) => o.id === activeId);
    if (obj) {
      drawObjectTooltip(ctx, iso, obj);
    }
  }
}

function drawTatamiArea(ctx: CanvasRenderingContext2D, iso: IsoOrigin): void {
  const t0 = gridToScreen(1.15, 1.25, iso);
  const t1 = gridToScreen(4.55, 1.25, iso);
  const t2 = gridToScreen(4.55, 4.15, iso);
  const t3 = gridToScreen(1.15, 4.15, iso);

  // Dark sage brocade border (heri)
  drawPoly(ctx, [t0, t1, t2, t3], '#586d4c', INK, 2);

  // Two authentic tatami panels side by side
  const midTop = gridToScreen(2.85, 1.35, iso);
  const midBot = gridToScreen(2.85, 4.05, iso);

  const pA0 = gridToScreen(1.25, 1.35, iso);
  const pA1 = gridToScreen(2.78, 1.35, iso);
  const pA2 = gridToScreen(2.78, 4.05, iso);
  const pA3 = gridToScreen(1.25, 4.05, iso);
  drawPoly(ctx, [pA0, pA1, pA2, pA3], '#cfd7a2', '#586d4c', 1.5);

  const pB0 = gridToScreen(2.92, 1.35, iso);
  const pB1 = gridToScreen(4.45, 1.35, iso);
  const pB2 = gridToScreen(4.45, 4.05, iso);
  const pB3 = gridToScreen(2.92, 4.05, iso);
  drawPoly(ctx, [pB0, pB1, pB2, pB3], '#d8e0ac', '#586d4c', 1.5);

  // Subtle woven tatami reed lines
  ctx.save();
  ctx.strokeStyle = 'rgba(104, 118, 68, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 7; i++) {
    const gy = 1.35 + i * (2.7 / 8);
    const l1 = gridToScreen(1.27, gy, iso);
    const l2 = gridToScreen(2.76, gy, iso);
    ctx.beginPath();
    ctx.moveTo(l1.x, l1.y);
    ctx.lineTo(l2.x, l2.y);
    ctx.stroke();

    const r1 = gridToScreen(2.94, gy, iso);
    const r2 = gridToScreen(4.43, gy, iso);
    ctx.beginPath();
    ctx.moveTo(r1.x, r1.y);
    ctx.lineTo(r2.x, r2.y);
    ctx.stroke();
  }
  // Center seam highlight
  ctx.strokeStyle = '#47593d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(midTop.x, midTop.y);
  ctx.lineTo(midBot.x, midBot.y);
  ctx.stroke();
  ctx.restore();
}

function drawWallWindow(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  wallH: number,
  palette: ReturnType<typeof getTimePalette>,
  isRaining: boolean,
  timeSec: number
): void {
  const b0 = gridToScreen(0, 1.15, iso);
  const b1 = gridToScreen(0, 3.05, iso);
  const botOff = wallH * 0.32;
  const topOff = wallH * 0.82;

  const p0 = { x: b0.x, y: b0.y - topOff };
  const p1 = { x: b1.x, y: b1.y - topOff };
  const p2 = { x: b1.x, y: b1.y - botOff };
  const p3 = { x: b0.x, y: b0.y - botOff };

  const sGrad = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  sGrad.addColorStop(0, palette.skyTop);
  sGrad.addColorStop(1, palette.skyBottom);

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

  // Distant Tokyo rooftops & power line silhouette
  ctx.fillStyle = palette.isNight ? '#21293d' : isRaining ? '#626f7a' : '#b89485';
  const midY = (p2.y + p3.y) * 0.5 - 6;
  ctx.fillRect(p1.x - 10, midY, Math.abs(p0.x - p1.x) + 20, 44);

  if (isRaining) {
    ctx.strokeStyle = 'rgba(225, 240, 255, 0.78)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 16; i++) {
      const progress = (timeSec * 2.0 + i * 0.21) % 1;
      const rx = p1.x + ((i * 17) % Math.max(40, Math.abs(p0.x - p1.x)));
      const ry = p0.y - 10 + progress * (Math.abs(p2.y - p0.y) + 32);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 11);
      ctx.stroke();
    }
  } else if (palette.isNight) {
    ctx.fillStyle = '#fff5cc';
    for (let i = 0; i < 7; i++) {
      const sx = p1.x + (p0.x - p1.x) * (0.16 + i * 0.12);
      const sy = p1.y + (p0.y - p1.y) * (0.16 + i * 0.12) + 10 + (i % 2) * 14;
      const r = 1.3 + Math.sin(timeSec * 3 + i) * 0.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Soft sun & drifting cloud
    ctx.fillStyle = 'rgba(255, 250, 232, 0.85)';
    const cx = (p0.x + p1.x) * 0.5 + Math.sin(timeSec * 0.3) * 6;
    const cy = (p0.y + p1.y) * 0.5 + 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.arc(cx + 10, cy + 2, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Wooden frame & center sash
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

  // Cozy cream tied curtains on both edges of the window
  const cWidth = 13;
  drawPoly(
    ctx,
    [
      { x: p0.x - 2, y: p0.y - 3 },
      { x: p0.x - cWidth, y: p0.y + 4 },
      { x: p3.x - cWidth * 0.7, y: p3.y + 2 },
      { x: p3.x - 2, y: p3.y - 1 },
    ],
    'rgba(248, 236, 214, 0.92)',
    INK,
    1.5
  );
  drawPoly(
    ctx,
    [
      { x: p1.x + 2, y: p1.y - 3 },
      { x: p1.x + cWidth, y: p1.y - 8 },
      { x: p2.x + cWidth * 0.7, y: p2.y - 4 },
      { x: p2.x + 2, y: p2.y + 2 },
    ],
    'rgba(248, 236, 214, 0.92)',
    INK,
    1.5
  );
}

function drawWallAC(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number, isWarmMode: boolean): void {
  const b0 = gridToScreen(0, 3.85, iso);
  const b1 = gridToScreen(0, 5.15, iso);
  const topOff = wallH * 0.86;
  const botOff = wallH * 0.69;
  const pts = [
    { x: b0.x, y: b0.y - topOff },
    { x: b1.x, y: b1.y - topOff },
    { x: b1.x, y: b1.y - botOff },
    { x: b0.x, y: b0.y - botOff },
  ];
  drawPoly(ctx, pts, '#f7f3ea', INK, 1.8);

  // Air vent line & tiny glowing LED indicator
  ctx.strokeStyle = '#998b7c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(b0.x - 4, b0.y - botOff - 4);
  ctx.lineTo(b1.x + 4, b1.y - botOff - 4);
  ctx.stroke();

  ctx.fillStyle = isWarmMode ? '#f08a38' : '#56b870';
  ctx.beginPath();
  ctx.arc(b0.x - 7, b0.y - (topOff + botOff) * 0.5, 2.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchenBacksplash(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number): void {
  const b0 = gridToScreen(0, 3.5, iso);
  const b1 = gridToScreen(0, 5.2, iso);
  const botOff = wallH * 0.28;
  const topOff = wallH * 0.56;
  drawPoly(
    ctx,
    [
      { x: b0.x, y: b0.y - topOff },
      { x: b1.x, y: b1.y - topOff },
      { x: b1.x, y: b1.y - botOff },
      { x: b0.x, y: b0.y - botOff },
    ],
    '#f4ebd9',
    '#bfa88e',
    1.2
  );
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
  drawPoly(ctx, pts, highlight ? '#dea768' : '#c6925c', highlight ? '#ffbe52' : INK, highlight ? 3 : 2.2);

  const midX = (b0.x + b1.x) * 0.5;
  const midY = (b0.y + b1.y) * 0.5 - (botOff + topOff) * 0.5;
  ctx.fillStyle = '#fff9ec';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(midX - 19, midY - 13, 17, 20);
  ctx.strokeRect(midX - 19, midY - 13, 17, 20);
  ctx.fillStyle = '#d14b3c';
  ctx.beginPath();
  ctx.arc(midX - 10.5, midY - 2, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dff0dc';
  ctx.fillRect(midX + 3, midY - 7, 16, 17);
  ctx.strokeRect(midX + 3, midY - 7, 16, 17);
}

function drawWallShelf(ctx: CanvasRenderingContext2D, iso: IsoOrigin, wallH: number): void {
  const b0 = gridToScreen(4.15, 0.05, iso);
  const b1 = gridToScreen(5.35, 0.05, iso);
  const off = wallH * 0.62;
  drawPoly(
    ctx,
    [
      { x: b0.x, y: b0.y - off - 6 },
      { x: b1.x, y: b1.y - off - 6 },
      { x: b1.x, y: b1.y - off },
      { x: b0.x, y: b0.y - off },
    ],
    '#a6764c',
    INK,
    1.6
  );

  // Tiny colorful books & teacup sitting on wall shelf
  const mx = (b0.x + b1.x) * 0.5;
  const my = (b0.y + b1.y) * 0.5 - off - 6;
  const colors = ['#c95843', '#3b7d65', '#e5a93c'];
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(mx - 18 + idx * 7, my - 13 + idx * 2, 6, 13);
    ctx.strokeRect(mx - 18 + idx * 7, my - 13 + idx * 2, 6, 13);
  });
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

function drawZabuton(ctx: CanvasRenderingContext2D, iso: IsoOrigin): void {
  drawIsoBox(ctx, iso, 4.45, 1.75, 0.72, 0.72, 5, '#d67e56', '#b5633e', '#99502f', 1.5);
}

function drawFuton(ctx: CanvasRenderingContext2D, iso: IsoOrigin, highlight: boolean): void {
  const h = Math.max(10, iso.tileH * 0.28);
  drawIsoBox(ctx, iso, 0.85, 0.75, 2.0, 1.3, h, '#fbf4e6', '#e7dbc6', '#d8c8af', highlight ? 2.8 : 2);
  // Folded cream quilt cuff + sage blanket
  drawIsoBox(ctx, iso, 1.36, 0.77, 0.24, 1.26, h + 5, '#fffaf0', '#e8dcc7', '#d8cab2', 1.5);
  drawIsoBox(ctx, iso, 1.56, 0.78, 1.27, 1.24, h + 4, '#568d77', '#3f6e5c', '#355c4c', 1.8);
  // Fluffy pillow
  drawIsoBox(ctx, iso, 0.94, 1.0, 0.44, 0.82, h + 7, '#fffdf8', '#eadcc6', '#dfd0b8', 1.6);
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
  drawIsoBox(ctx, iso, 4.05, 0.55, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 5.42, 0.55, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 4.05, 1.42, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);
  drawIsoBox(ctx, iso, 5.42, 1.42, 0.16, 0.16, deskH, '#8c5d3c', '#7a4f31', '#653f25', 1.5);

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

  // Laptop + glowing screen
  const lapIso = { ...iso, originY: iso.originY - deskH - 8 };
  drawIsoBox(ctx, lapIso, 4.48, 0.82, 0.58, 0.45, 4, '#6b7582', '#525b66', '#404852', 1.4);
  const s0 = gridToScreen(4.5, 0.82, lapIso);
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

  // Study notebook + ceramic mug
  drawIsoBox(ctx, lapIso, 5.14, 0.96, 0.34, 0.38, 3, '#ffdf91', '#e0ba67', '#c9a04d', 1.3);
  drawIsoBox(ctx, lapIso, 5.2, 0.62, 0.18, 0.18, 9, '#fff7ec', '#d97b54', '#b8613d', 1.3);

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

  // Small dish towel hanging on counter side
  const tw0 = gridToScreen(1.56, 4.5, iso);
  const tw1 = gridToScreen(1.56, 4.95, iso);
  drawPoly(
    ctx,
    [
      { x: tw0.x, y: tw0.y - counterH * 0.72 },
      { x: tw1.x, y: tw1.y - counterH * 0.72 },
      { x: tw1.x, y: tw1.y - counterH * 0.28 },
      { x: tw0.x, y: tw0.y - counterH * 0.28 },
    ],
    '#d97b54',
    INK,
    1.3
  );

  // Rice Cooker + subtle green LED + rising steam curls
  const rcIso = { ...iso, originY: iso.originY - counterH };
  drawIsoBox(ctx, rcIso, 0.7, 3.85, 0.56, 0.56, 16, '#fff8ef', '#e3d8ca', '#d1c3b2', 1.6);

  const st = gridToScreen(0.98, 4.13, rcIso);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.76)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const phase = (timeSec * 1.4 + i * 0.5) % 1;
    const yOff = 18 + phase * 19;
    const xOff = Math.sin(timeSec * 3 + i * 2) * 3.5 + (i === 0 ? -4 : 4);
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath();
    ctx.moveTo(st.x + xOff, st.y - yOff);
    ctx.lineTo(st.x + xOff + 2, st.y - yOff - 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSuitcaseAndBox(ctx: CanvasRenderingContext2D, iso: IsoOrigin): void {
  // Cardboard moving box with tape line
  drawIsoBox(ctx, iso, 1.5, 4.9, 0.7, 0.65, 22, '#d8aa72', '#bd8c55', '#a67642', 1.8);
  // Red travel suitcase with handle bar
  drawIsoBox(ctx, iso, 2.35, 5.0, 0.8, 0.45, 26, '#cf5946', '#b34332', '#943526', 1.8);
  const hPt = gridToScreen(2.75, 5.22, iso);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(hPt.x - 6, hPt.y - 36, 12, 10);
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
  // Genkan recessed mat
  const m0 = gridToScreen(4.65, 4.05, iso);
  const m1 = gridToScreen(5.75, 4.05, iso);
  const m2 = gridToScreen(5.75, 5.2, iso);
  const m3 = gridToScreen(4.65, 5.2, iso);
  drawPoly(ctx, [m0, m1, m2, m3], highlight ? '#f2cf8d' : '#a88464', INK, 1.8);

  // Pair of neatly parked sneakers at the genkan!
  drawIsoBox(ctx, iso, 4.82, 4.78, 0.24, 0.14, 5, '#ece4d8', '#3c4d66', '#2e3c52', 1.2);
  drawIsoBox(ctx, iso, 4.86, 4.98, 0.24, 0.14, 5, '#ece4d8', '#3c4d66', '#2e3c52', 1.2);

  // Door frame & panel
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

  // Small terracotta umbrella stand with clear vinyl umbrella beside the door
  drawIsoBox(ctx, iso, 5.42, 3.62, 0.28, 0.28, 12, '#c8734d', '#b05d3a', '#964a2b', 1.4);
  const umb = gridToScreen(5.56, 3.76, iso);
  ctx.strokeStyle = '#d8e9f2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(umb.x, umb.y - 10);
  ctx.lineTo(umb.x + 2, umb.y - 30);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(umb.x + 4, umb.y - 31, 3.2, Math.PI, Math.PI * 2);
  ctx.stroke();
}

export function drawProtagonist(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  p: PlayerVisual,
  timeSec: number,
  outfitId?: string
): void {
  const outfit = getOutfitById(outfitId);
  const pos = gridToScreen(p.gx, p.gy, iso);
  const scale = Math.max(0.76, Math.min(1.16, iso.tileW / 90));
  const bob = p.isMoving ? Math.abs(Math.sin(p.walkPhase * 10)) * 5 : Math.sin(timeSec * 3) * 1.4;
  const legSwing = p.isMoving ? Math.sin(p.walkPhase * 10) * 5.5 : 0;

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(74, 46, 32, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Legs (pants matching outfit)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = outfit.pantsColor;
  ctx.beginPath();
  ctx.roundRect(-9, -20 + legSwing * 0.4, 7, 17, 3);
  ctx.roundRect(2, -20 - legSwing * 0.4, 7, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Swinging arms
  ctx.fillStyle = outfit.sleeveColor;
  ctx.beginPath();
  ctx.roundRect(-16, -40 - legSwing * 0.3, 6, 17, 3);
  ctx.roundRect(10, -40 + legSwing * 0.3, 6, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Torso (equipped jacket/cardigan/coat/haori)
  ctx.fillStyle = outfit.coatColor;
  ctx.beginPath();
  ctx.roundRect(-12, -44, 24, 27, 8);
  ctx.fill();
  ctx.stroke();

  // Inner shirt
  ctx.fillStyle = outfit.shirtColor;
  ctx.beginPath();
  ctx.roundRect(-4.5, -43, 9, 22, 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#f2c496';
  ctx.beginPath();
  ctx.arc(0, -56, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle warm cheek blush
  const dir = p.facingLeft ? -2.4 : 2.4;
  ctx.fillStyle = 'rgba(224, 118, 92, 0.32)';
  ctx.beginPath();
  ctx.ellipse(-7.5 + dir, -51, 3.2, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(7.5 + dir, -51, 3.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair (neat layered dark brown matching portrait_raka)
  ctx.fillStyle = '#3d251b';
  ctx.beginPath();
  ctx.arc(0, -60, 15.6, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(13, -55);
  ctx.quadraticCurveTo(5, -63, -3, -56);
  ctx.quadraticCurveTo(-9, -62, -14, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes with occasional natural blink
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

  // Speech/thought bubble
  if (p.bubbleText && p.bubbleTimer > 0) {
    ctx.font = '700 12px "Nunito", ui-rounded, system-ui, sans-serif';
    const textW = ctx.measureText(p.bubbleText).width;
    const bw = textW + 20;
    const bh = 28;
    ctx.fillStyle = '#fffdf6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -106, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.bubbleText, 0, -92);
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

import type { GameState } from '../types/game';
import {
  BUILDING_INTERIORS,
  type BuildingInteriorId,
  type InteriorObject,
} from '../packs/jp/interiors';
import { getIsoOrigin, gridToScreen, ROOM_SIZE, type IsoOrigin } from './isoMath';
import { drawProtagonist, type PlayerVisual } from './roomRenderer';
import { getNpcAvailableBondEvent, getPendingCareerStoryEvent, SIDE_STORY_EVENTS } from '../packs/jp/storyEvents';

const INK = '#4a2e20';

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

function getInteriorTheme(id: BuildingInteriorId) {
  switch (id) {
    case 'konbini':
      return {
        bgTop: '#d7e8dc',
        bgBottom: '#bdd4c5',
        floor: '#f5f1e6',
        floorLine: 'rgba(130, 148, 134, 0.25)',
        wallLeft: '#fdfaf0',
        wallRight: '#f0eadb',
        trim: '#2f6f57',
        slabL: '#9ab0a1',
        slabR: '#7e9686',
      };
    case 'warehouse':
      return {
        bgTop: '#c4bfb8',
        bgBottom: '#a6a098',
        floor: '#c9c4bc',
        floorLine: 'rgba(92, 86, 80, 0.24)',
        wallLeft: '#ded9d0',
        wallRight: '#cfc9bf',
        trim: '#e0983b',
        slabL: '#8c867e',
        slabR: '#736d66',
      };
    case 'cafe':
      return {
        bgTop: '#cfa582',
        bgBottom: '#b08160',
        floor: '#b58459',
        floorLine: 'rgba(74, 46, 32, 0.34)',
        wallLeft: '#f5e0c3',
        wallRight: '#e8cda8',
        trim: '#b8543d',
        slabL: '#875a38',
        slabR: '#6e472a',
      };
    case 'clinic':
      return {
        bgTop: '#d2e5dc',
        bgBottom: '#b8d1c5',
        floor: '#eef4ef',
        floorLine: 'rgba(110, 145, 128, 0.22)',
        wallLeft: '#f9fcf8',
        wallRight: '#ebf2ec',
        trim: '#6fa38c',
        slabL: '#92b0a1',
        slabR: '#79998a',
      };
    case 'station':
      return {
        bgTop: '#c5d8e2',
        bgBottom: '#a5becb',
        floor: '#e8e5dc',
        floorLine: 'rgba(90, 108, 122, 0.24)',
        wallLeft: '#f4f2ec',
        wallRight: '#e6e2d8',
        trim: '#446575',
        slabL: '#869eab',
        slabR: '#6d8694',
      };
    case 'cityhall':
      return {
        bgTop: '#d8d5cc',
        bgBottom: '#beb9ad',
        floor: '#efe9dc',
        floorLine: 'rgba(110, 100, 86, 0.22)',
        wallLeft: '#faf6ec',
        wallRight: '#ede6d8',
        trim: '#5f707d',
        slabL: '#9c978c',
        slabR: '#827d73',
      };
    case 'laundry':
      return {
        bgTop: '#cde3ef',
        bgBottom: '#b1cfe0',
        floor: '#f0f7fa',
        floorLine: 'rgba(100, 145, 170, 0.22)',
        wallLeft: '#fafdff',
        wallRight: '#e9f3f8',
        trim: '#5a99ba',
        slabL: '#8cb3c7',
        slabR: '#729bb0',
      };
    case 'bookstore':
      return {
        bgTop: '#d4c3aa',
        bgBottom: '#b8a286',
        floor: '#c2996d',
        floorLine: 'rgba(74, 46, 32, 0.28)',
        wallLeft: '#f7efe0',
        wallRight: '#ebdfc9',
        trim: '#3d634d',
        slabL: '#916e4c',
        slabR: '#785a3d',
      };
    case 'postoffice':
      return {
        bgTop: '#dfd3c6',
        bgBottom: '#c4b6a6',
        floor: '#f2ece1',
        floorLine: 'rgba(120, 100, 90, 0.22)',
        wallLeft: '#fcf8f2',
        wallRight: '#efe6da',
        trim: '#cf4d3a',
        slabL: '#a68c7c',
        slabR: '#8c7263',
      };
    case 'ramen':
      return {
        bgTop: '#d6a98b',
        bgBottom: '#b88565',
        floor: '#b07b54',
        floorLine: 'rgba(74, 46, 32, 0.34)',
        wallLeft: '#f7e5c6',
        wallRight: '#ebd2aa',
        trim: '#b84232',
        slabL: '#875838',
        slabR: '#6e4529',
      };
    case 'bakery':
      return {
        bgTop: '#ebd5b5',
        bgBottom: '#cfa97c',
        floor: '#e6c99e',
        floorLine: 'rgba(140, 100, 62, 0.28)',
        wallLeft: '#fff8ec',
        wallRight: '#f5e7d0',
        trim: '#d98a3c',
        slabL: '#b88c5c',
        slabR: '#9c7347',
      };
    case 'sento':
      return {
        bgTop: '#b8d7e8',
        bgBottom: '#93bcd1',
        floor: '#d9edf5',
        floorLine: 'rgba(84, 136, 163, 0.26)',
        wallLeft: '#f2f9fc',
        wallRight: '#e1f0f7',
        trim: '#4c7b96',
        slabL: '#7ba3b8',
        slabR: '#61889e',
      };
    case 'office':
      return {
        bgTop: '#c4d4e0',
        bgBottom: '#9fb4c4',
        floor: '#ebeef2',
        floorLine: 'rgba(78, 103, 122, 0.22)',
        wallLeft: '#f7fafc',
        wallRight: '#e4ecf2',
        trim: '#4e677a',
        slabL: '#8095a6',
        slabR: '#667a8a',
      };
    case 'clothing':
      return {
        bgTop: '#ebd2d6',
        bgBottom: '#d6b2b8',
        floor: '#f5e8dc',
        floorLine: 'rgba(130, 88, 92, 0.22)',
        wallLeft: '#fff9fa',
        wallRight: '#f7eaec',
        trim: '#c26b7c',
        slabL: '#b88c94',
        slabR: '#9c727a',
      };
    case 'furniture':
      return {
        bgTop: '#d7dcc9',
        bgBottom: '#b8c2a6',
        floor: '#d8ba91',
        floorLine: 'rgba(92, 68, 44, 0.26)',
        wallLeft: '#faf6ec',
        wallRight: '#ede6d5',
        trim: '#4e7868',
        slabL: '#9e8465',
        slabR: '#826b50',
      };
    case 'supermarket':
      return {
        bgTop: '#ebd7b5',
        bgBottom: '#d4b587',
        floor: '#f5f0e6',
        floorLine: 'rgba(140, 108, 72, 0.2)',
        wallLeft: '#fffaf0',
        wallRight: '#f5ead6',
        trim: '#d97a26',
        slabL: '#bd8f5e',
        slabR: '#a17648',
      };
    case 'electronics':
      return {
        bgTop: '#bfd4eb',
        bgBottom: '#93b4d6',
        floor: '#edf2f7',
        floorLine: 'rgba(62, 100, 145, 0.2)',
        wallLeft: '#f7fbff',
        wallRight: '#e6f0fa',
        trim: '#2f65a6',
        slabL: '#7a9ec4',
        slabR: '#5f82a8',
      };
    case 'bikeshop':
      return {
        bgTop: '#c9e0cc',
        bgBottom: '#a2c4a8',
        floor: '#e8e4d8',
        floorLine: 'rgba(72, 112, 86, 0.22)',
        wallLeft: '#f7fbf5',
        wallRight: '#e6f0e4',
        trim: '#397351',
        slabL: '#7fa88b',
        slabR: '#658c71',
      };
  }
}

export function renderBuildingInterior(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  interiorId: BuildingInteriorId,
  state: GameState,
  player: PlayerVisual,
  hoveredObjId: string | null,
  nearObjId: string | null,
  timeSec: number
): void {
  const def = BUILDING_INTERIORS[interiorId];
  const theme = getInteriorTheme(interiorId);
  const iso = getIsoOrigin(width, height);
  const wallH = iso.tileH * 3.15;

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const f0 = gridToScreen(0, 0, iso);
  const f1 = gridToScreen(ROOM_SIZE, 0, iso);
  const f2 = gridToScreen(ROOM_SIZE, ROOM_SIZE, iso);
  const f3 = gridToScreen(0, ROOM_SIZE, iso);

  ctx.fillStyle = 'rgba(58, 32, 18, 0.16)';
  ctx.beginPath();
  ctx.moveTo(f0.x, f0.y + 24);
  ctx.lineTo(f1.x + 12, f1.y + 28);
  ctx.lineTo(f2.x, f2.y + 36);
  ctx.lineTo(f3.x - 12, f3.y + 28);
  ctx.closePath();
  ctx.fill();

  const slabH = Math.max(11, iso.tileH * 0.36);
  drawPoly(ctx, [f3, f2, { x: f2.x, y: f2.y + slabH }, { x: f3.x, y: f3.y + slabH }], theme.slabL, INK, 2.2);
  drawPoly(ctx, [f1, f2, { x: f2.x, y: f2.y + slabH }, { x: f1.x, y: f1.y + slabH }], theme.slabR, INK, 2.2);
  drawPoly(ctx, [f0, f1, f2, f3], theme.floor, INK, 2.2);

  ctx.save();
  ctx.strokeStyle = theme.floorLine;
  ctx.lineWidth = 1.1;
  for (let i = 1; i < ROOM_SIZE; i++) {
    const a1 = gridToScreen(i, 0, iso);
    const b1 = gridToScreen(i, ROOM_SIZE, iso);
    ctx.beginPath();
    ctx.moveTo(a1.x, a1.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.stroke();

    if (interiorId !== 'cafe') {
      const a2 = gridToScreen(0, i, iso);
      const b2 = gridToScreen(ROOM_SIZE, i, iso);
      ctx.beginPath();
      ctx.moveTo(a2.x, a2.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Unique floor accents
  if (interiorId === 'warehouse') {
    const z0 = gridToScreen(0.8, 1.3, iso);
    const z1 = gridToScreen(3.3, 1.3, iso);
    const z2 = gridToScreen(3.3, 3.4, iso);
    const z3 = gridToScreen(0.8, 3.4, iso);
    drawPoly(ctx, [z0, z1, z2, z3], 'rgba(235, 185, 62, 0.16)', '#d99a2b', 2);
  } else if (interiorId === 'cafe') {
    const r0 = gridToScreen(1.8, 2.4, iso);
    const r1 = gridToScreen(4.3, 2.4, iso);
    const r2 = gridToScreen(4.3, 4.4, iso);
    const r3 = gridToScreen(1.8, 4.4, iso);
    drawPoly(ctx, [r0, r1, r2, r3], '#e8d0ad', '#9c6b43', 1.8);
  } else if (interiorId === 'station') {
    // Yellow tactile guiding path across station concourse!
    const t0 = gridToScreen(2.2, 4.3, iso);
    const t1 = gridToScreen(4.6, 4.3, iso);
    const t2 = gridToScreen(4.6, 4.65, iso);
    const t3 = gridToScreen(2.2, 4.65, iso);
    drawPoly(ctx, [t0, t1, t2, t3], '#e5bd4b', '#b8922c', 1.2);
  }

  const wTop0 = { x: f0.x, y: f0.y - wallH };
  const wTop1 = { x: f1.x, y: f1.y - wallH };
  const wTop3 = { x: f3.x, y: f3.y - wallH };

  drawPoly(ctx, [wTop3, wTop0, f0, f3], theme.wallLeft, INK, 2.2);
  drawPoly(ctx, [wTop0, wTop1, f1, f0], theme.wallRight, INK, 2.2);

  const stripeTop = wallH * 0.88;
  const stripeBot = wallH * 0.78;
  drawPoly(
    ctx,
    [{ x: f3.x, y: f3.y - stripeTop }, { x: f0.x, y: f0.y - stripeTop }, { x: f0.x, y: f0.y - stripeBot }, { x: f3.x, y: f3.y - stripeBot }],
    theme.trim,
    INK,
    1.5
  );
  drawPoly(
    ctx,
    [{ x: f0.x, y: f0.y - stripeTop }, { x: f1.x, y: f1.y - stripeTop }, { x: f1.x, y: f1.y - stripeBot }, { x: f0.x, y: f0.y - stripeBot }],
    theme.trim,
    INK,
    1.5
  );

  const thick = 8;
  drawPoly(
    ctx,
    [{ x: wTop3.x - thick, y: wTop3.y - thick * 0.4 }, { x: wTop0.x, y: wTop0.y - thick * 0.7 }, wTop0, wTop3],
    theme.slabL,
    INK,
    2
  );
  drawPoly(
    ctx,
    [{ x: wTop0.x, y: wTop0.y - thick * 0.7 }, { x: wTop1.x + thick, y: wTop1.y - thick * 0.4 }, wTop1, wTop0],
    theme.slabR,
    INK,
    2
  );

  drawInteriorWallDetails(ctx, iso, wallH, interiorId, state.timeBlock === 'malam');

  if (player.isMoving) {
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

  interface RenderItem {
    depth: number;
    draw: () => void;
  }
  const items: RenderItem[] = [];

  addBuildingFurniture(items, ctx, iso, interiorId, hoveredObjId, nearObjId, timeSec);

  const doorHl = hoveredObjId === 'exit_door' || nearObjId === 'exit_door';
  items.push({
    depth: 4.9 + 4.3 + 1.0,
    draw: () => drawExitDoor(ctx, iso, wallH, interiorId, doorHl),
  });

  const hasNpcAlert = (npcName: string): boolean => {
    const careerEv = getPendingCareerStoryEvent(state);
    if (interiorId === 'office' && npcName.includes('Dimas')) {
      return (
        !state.seenEvents.includes(SIDE_STORY_EVENTS.office_dimas.id) ||
        Boolean(getNpcAvailableBondEvent(state, 'dimas'))
      );
    }
    if (interiorId === 'clothing' && npcName.includes('Rina')) {
      return (
        !state.seenEvents.includes(SIDE_STORY_EVENTS.boutique_rina.id) ||
        Boolean(getNpcAvailableBondEvent(state, 'rina'))
      );
    }
    if (interiorId === 'supermarket' && npcName.includes('Nenek')) {
      return !state.seenEvents.includes(SIDE_STORY_EVENTS.supermarket_obaa.id);
    }
    if (interiorId === 'sento') {
      return !state.seenEvents.includes(SIDE_STORY_EVENTS.sento_rain.id);
    }
    if (interiorId === 'postoffice') {
      return !state.seenEvents.includes(SIDE_STORY_EVENTS.postoffice_letter.id);
    }
    if (interiorId === 'bookstore') {
      return !state.seenEvents.includes(SIDE_STORY_EVENTS.bookstore_manga.id);
    }
    if (interiorId === 'station') {
      return !state.seenEvents.includes(SIDE_STORY_EVENTS.station_tourist.id);
    }
    if (interiorId === 'warehouse' && npcName.includes('Sato')) {
      return Boolean(getNpcAvailableBondEvent(state, 'mentor')) || Boolean(careerEv && careerEv.pathFilter === 'pekerja');
    }
    if (interiorId === 'cafe' && npcName.includes('Tanaka')) {
      return Boolean(getNpcAvailableBondEvent(state, 'mentor')) || Boolean(careerEv && careerEv.pathFilter === 'freelance');
    }
    return false;
  };

  items.push({
    depth: def.npc.gx + def.npc.gy + 0.35,
    draw: () => drawInteriorNpc(ctx, iso, def.npc, timeSec, hasNpcAlert(def.npc.name)),
  });

  if (def.extraNpcs) {
    def.extraNpcs.forEach((en, idx) => {
      items.push({
        depth: en.gx + en.gy + 0.35,
        draw: () => drawInteriorNpc(ctx, iso, en, timeSec + idx * 1.1 + 0.6, hasNpcAlert(en.name)),
      });
    });
  }

  items.push({
    depth: player.gx + player.gy + 0.45,
    draw: () => drawProtagonist(ctx, iso, player, timeSec, state.equippedOutfit),
  });

  items.sort((a, b) => a.depth - b.depth);
  items.forEach((it) => it.draw());

  const activeId = hoveredObjId || nearObjId;
  if (activeId && state.screen === 'playing' && (!player.bubbleText || player.bubbleTimer <= 0 || hoveredObjId)) {
    const obj = def.objects.find((o) => o.id === activeId);
    if (obj) drawInteriorTooltip(ctx, iso, obj);
  }
}

function drawInteriorWallDetails(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  wallH: number,
  id: BuildingInteriorId,
  isNight: boolean
): void {
  if (id === 'konbini') {
    const b0 = gridToScreen(0.5, 0.04, iso);
    const b1 = gridToScreen(2.7, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: b0.x, y: b0.y - wallH * 0.72 }, { x: b1.x, y: b1.y - wallH * 0.72 }, { x: b1.x, y: b1.y - 8 }, { x: b0.x, y: b0.y - 8 }],
      '#d9f0f5',
      INK,
      2
    );
    ['#4ca173', '#e57b42', '#ffcf63', '#5c94bd'].forEach((c, i) => {
      const yOff = 18 + i * 16;
      ctx.strokeStyle = c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b0.x + 6, b0.y - yOff);
      ctx.lineTo(b1.x - 6, b1.y - yOff);
      ctx.stroke();
    });
  } else if (id === 'cafe') {
    const w0 = gridToScreen(0, 1.3, iso);
    const w1 = gridToScreen(0, 3.2, iso);
    drawPoly(
      ctx,
      [{ x: w0.x, y: w0.y - wallH * 0.74 }, { x: w1.x, y: w1.y - wallH * 0.74 }, { x: w1.x, y: w1.y - wallH * 0.28 }, { x: w0.x, y: w0.y - wallH * 0.28 }],
      isNight ? '#304063' : '#fce4b3',
      INK,
      2.2
    );
    const c0 = gridToScreen(1.4, 0.04, iso);
    const c1 = gridToScreen(3.1, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: c0.x, y: c0.y - wallH * 0.72 }, { x: c1.x, y: c1.y - wallH * 0.72 }, { x: c1.x, y: c1.y - wallH * 0.34 }, { x: c0.x, y: c0.y - wallH * 0.34 }],
      '#394c42',
      '#8f5e3b',
      2.6
    );
  } else if (id === 'clinic') {
    const p0 = gridToScreen(1.2, 0.04, iso);
    const p1 = gridToScreen(2.5, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: p0.x, y: p0.y - wallH * 0.72 }, { x: p1.x, y: p1.y - wallH * 0.72 }, { x: p1.x, y: p1.y - wallH * 0.32 }, { x: p0.x, y: p0.y - wallH * 0.32 }],
      '#fffdf6',
      INK,
      1.8
    );
    const mx = (p0.x + p1.x) * 0.5;
    const my = (p0.y + p1.y) * 0.5 - wallH * 0.52;
    ctx.fillStyle = '#d85b4a';
    ctx.fillRect(mx - 3, my - 10, 6, 20);
    ctx.fillRect(mx - 10, my - 3, 20, 6);
  } else if (id === 'warehouse') {
    const s0 = gridToScreen(0, 3.6, iso);
    const s1 = gridToScreen(0, 5.1, iso);
    drawPoly(
      ctx,
      [{ x: s0.x, y: s0.y - wallH * 0.72 }, { x: s1.x, y: s1.y - wallH * 0.72 }, { x: s1.x, y: s1.y - wallH * 0.34 }, { x: s0.x, y: s0.y - wallH * 0.34 }],
      '#fff3d4',
      '#d9822b',
      2.2
    );
  } else if (id === 'station') {
    // Illuminated Tokyo Rail Route Map (路線図) on right wall!
    const m0 = gridToScreen(1.3, 0.04, iso);
    const m1 = gridToScreen(3.2, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: m0.x, y: m0.y - wallH * 0.74 }, { x: m1.x, y: m1.y - wallH * 0.74 }, { x: m1.x, y: m1.y - wallH * 0.34 }, { x: m0.x, y: m0.y - wallH * 0.34 }],
      '#fffdf6',
      INK,
      2
    );
    const my = (m0.y + m1.y) * 0.5 - wallH * 0.54;
    ctx.strokeStyle = '#58a363';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(m0.x + 8, my);
    ctx.lineTo(m1.x - 8, my + 8);
    ctx.stroke();
    ctx.strokeStyle = '#e57b42';
    ctx.beginPath();
    ctx.moveTo(m0.x + 12, my + 10);
    ctx.lineTo(m1.x - 10, my - 4);
    ctx.stroke();
  } else if (id === 'cityhall') {
    // Digital Queue Number Display Board on right wall
    const b0 = gridToScreen(1.2, 0.04, iso);
    const b1 = gridToScreen(2.7, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: b0.x, y: b0.y - wallH * 0.72 }, { x: b1.x, y: b1.y - wallH * 0.72 }, { x: b1.x, y: b1.y - wallH * 0.42 }, { x: b0.x, y: b0.y - wallH * 0.42 }],
      '#2c3945',
      INK,
      2
    );
  } else if (id === 'laundry') {
    // Bright sunlit window on right wall
    const w0 = gridToScreen(1.6, 0.04, iso);
    const w1 = gridToScreen(3.5, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: w0.x, y: w0.y - wallH * 0.72 }, { x: w1.x, y: w1.y - wallH * 0.72 }, { x: w1.x, y: w1.y - wallH * 0.34 }, { x: w0.x, y: w0.y - wallH * 0.34 }],
      isNight ? '#354b6e' : '#d5f0fa',
      INK,
      2
    );
  } else if (id === 'bookstore') {
    // Warm hanging poster & wooden wall bookshelf frame
    const p0 = gridToScreen(1.4, 0.04, iso);
    const p1 = gridToScreen(3.1, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: p0.x, y: p0.y - wallH * 0.73 }, { x: p1.x, y: p1.y - wallH * 0.73 }, { x: p1.x, y: p1.y - wallH * 0.36 }, { x: p0.x, y: p0.y - wallH * 0.36 }],
      '#3d634d',
      '#8f5e3b',
      2.2
    );
  } else if (id === 'postoffice') {
    // Red postal service banner board
    const p0 = gridToScreen(1.3, 0.04, iso);
    const p1 = gridToScreen(2.9, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: p0.x, y: p0.y - wallH * 0.72 }, { x: p1.x, y: p1.y - wallH * 0.72 }, { x: p1.x, y: p1.y - wallH * 0.4 }, { x: p0.x, y: p0.y - wallH * 0.4 }],
      '#fffdf6',
      '#cf4d3a',
      2.4
    );
  } else if (id === 'ramen') {
    // Warm wooden ramen menu plaques along the back wall
    [1.0, 1.8, 2.6].forEach((gx) => {
      const m0 = gridToScreen(gx, 0.04, iso);
      const m1 = gridToScreen(gx + 0.52, 0.04, iso);
      drawPoly(
        ctx,
        [{ x: m0.x, y: m0.y - wallH * 0.73 }, { x: m1.x, y: m1.y - wallH * 0.73 }, { x: m1.x, y: m1.y - wallH * 0.4 }, { x: m0.x, y: m0.y - wallH * 0.4 }],
        '#f2d39b',
        INK,
        1.6
      );
    });
  } else if (id === 'bakery') {
    // Cozy bakery window & chalkboard sign
    const w0 = gridToScreen(1.5, 0.04, iso);
    const w1 = gridToScreen(3.3, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: w0.x, y: w0.y - wallH * 0.72 }, { x: w1.x, y: w1.y - wallH * 0.72 }, { x: w1.x, y: w1.y - wallH * 0.34 }, { x: w0.x, y: w0.y - wallH * 0.34 }],
      isNight ? '#304063' : '#fce8c0',
      '#d98a3c',
      2.2
    );
  } else if (id === 'sento') {
    // Classic Japanese Mount Fuji mural painted on the back wall!
    const m0 = gridToScreen(0.4, 0.04, iso);
    const m1 = gridToScreen(3.6, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: m0.x, y: m0.y - wallH * 0.75 }, { x: m1.x, y: m1.y - wallH * 0.75 }, { x: m1.x, y: m1.y - wallH * 0.24 }, { x: m0.x, y: m0.y - wallH * 0.24 }],
      '#8ad0f0',
      INK,
      2
    );
    const peak = gridToScreen(2.0, 0.04, iso);
    const footL = gridToScreen(0.9, 0.04, iso);
    const footR = gridToScreen(3.1, 0.04, iso);
    drawPoly(
      ctx,
      [{ x: footL.x, y: footL.y - wallH * 0.25 }, { x: peak.x, y: peak.y - wallH * 0.65 }, { x: footR.x, y: footR.y - wallH * 0.25 }],
      '#4f7ea6',
      INK,
      1.6
    );
    drawPoly(
      ctx,
      [
        { x: (peak.x * 2 + footL.x) / 3, y: (peak.y - wallH * 0.65 + (footL.y - wallH * 0.25) * 0.45) / 1.45 },
        { x: peak.x, y: peak.y - wallH * 0.65 },
        { x: (peak.x * 2 + footR.x) / 3, y: (peak.y - wallH * 0.65 + (footR.y - wallH * 0.25) * 0.45) / 1.45 },
      ],
      '#ffffff',
      'transparent',
      0
    );
  }
}

function addBuildingFurniture(
  items: Array<{ depth: number; draw: () => void }>,
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  id: BuildingInteriorId,
  hoveredId: string | null,
  nearId: string | null,
  timeSec: number
): void {
  const isHl = (oid: string) => hoveredId === oid || nearId === oid;

  if (id === 'konbini') {
    items.push({
      depth: 0.7 + 1.2 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.2, 1.0, 2.7, 34, '#f8f5ec', '#e5decb', '#cfc6b0', isHl('konbini_shelf') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 34 }, 0.85, 1.45, 0.65, 0.7, 6, '#e57b42', '#c95c3c', '#a8472a', 1.2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 34 }, 0.85, 2.35, 0.65, 0.7, 6, '#4fa177', '#357855', '#275c41', 1.2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 34 }, 0.85, 3.15, 0.65, 0.55, 6, '#ffcf63', '#e0a938', '#bd8b24', 1.2);
      },
    });
    items.push({
      depth: 3.1 + 1.4 + 1.3,
      draw: () => {
        drawIsoBox(ctx, iso, 3.0, 1.5, 2.2, 0.75, 28, '#fff7e6', '#d8b48a', '#ba9266', isHl('konbini_counter') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 28 }, 3.4, 1.65, 0.55, 0.45, 12, '#69727d', '#4f5761', '#3b424a', 1.4);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 28 }, 4.5, 1.62, 0.55, 0.48, 13, '#f5efe6', '#d8cfc4', '#bfb5a8', 1.4);
      },
    });
  } else if (id === 'warehouse') {
    items.push({
      depth: 1.0 + 1.5 + 1.9,
      draw: () => {
        drawIsoBox(ctx, iso, 0.9, 1.5, 2.1, 1.5, 22, '#7c858f', '#606870', '#4c535c', isHl('warehouse_belt') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 22 };
        drawIsoBox(ctx, topIso, 1.1, 1.8, 0.5, 0.5, 14, '#d8aa72', '#bd8c55', '#a67642', 1.4);
        drawIsoBox(ctx, topIso, 1.8, 1.9, 0.48, 0.48, 12, '#91c4de', '#6ca4c2', '#5287a3', 1.4);
        drawIsoBox(ctx, topIso, 2.4, 2.1, 0.45, 0.45, 13, '#cf5946', '#b34332', '#943526', 1.4);
      },
    });
    items.push({
      depth: 3.8 + 1.5 + 1.0,
      draw: () => {
        drawIsoBox(ctx, iso, 3.7, 1.65, 1.5, 0.7, 26, '#c79663', '#a67648', '#8c5f35', isHl('warehouse_sato') ? 2.8 : 2);
      },
    });
    items.push({
      depth: 0.7 + 4.1 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 0.65, 3.9, 1.1, 1.1, 24, '#d8aa72', '#bd8c55', '#a67642', isHl('warehouse_signs') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 24 }, 0.85, 4.1, 0.7, 0.7, 14, '#e8c492', '#cc9f68', '#b0834d', 1.5);
      },
    });
  } else if (id === 'cafe') {
    items.push({
      depth: 0.8 + 1.7 + 1.5,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.65, 2.2, 0.78, 29, '#c78c56', '#8f5834', '#754424', isHl('cafe_bar') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 29 };
        drawIsoBox(ctx, topIso, 1.0, 1.8, 0.6, 0.5, 16, '#d96c4e', '#b85035', '#963c24', 1.5);
        const st = gridToScreen(1.3, 2.05, topIso);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.75)';
        ctx.lineWidth = 2;
        const ph = (timeSec * 1.4) % 1;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - 18 - ph * 16);
        ctx.lineTo(st.x + 3, st.y - 25 - ph * 16);
        ctx.stroke();
        ctx.restore();
      },
    });
    items.push({
      depth: 3.7 + 1.1 + 1.4,
      draw: () => {
        drawIsoBox(ctx, iso, 3.7, 1.1, 1.5, 1.15, 22, '#d8a46c', '#b8824d', '#9c6a3a', isHl('cafe_table') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 22 };
        drawIsoBox(ctx, topIso, 4.15, 1.45, 0.58, 0.45, 4, '#6b7582', '#525b66', '#404852', 1.4);
        drawIsoBox(ctx, topIso, 4.85, 1.35, 0.22, 0.22, 9, '#fff7ec', '#d97b54', '#b8613d', 1.3);
      },
    });
    items.push({
      depth: 0.6 + 3.8 + 1.4,
      draw: () => {
        drawIsoBox(ctx, iso, 0.6, 3.8, 1.0, 1.4, 34, '#a6764c', '#8c5e38', '#734a28', isHl('cafe_books') ? 2.8 : 2);
      },
    });
  } else if (id === 'clinic') {
    items.push({
      depth: 3.2 + 1.5 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.2, 0.78, 28, '#f9fcf8', '#a8cbb9', '#8ab39e', isHl('clinic_desk') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 28 }, 3.5, 1.7, 0.55, 0.45, 10, '#fffdf6', '#d85b4a', '#b54535', 1.4);
      },
    });
    items.push({
      depth: 0.9 + 2.2 + 2.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.9, 2.2, 0.95, 2.0, 16, '#8ab8a0', '#c79663', '#a67648', isHl('clinic_bench') ? 2.8 : 2);
      },
    });
    items.push({
      depth: 0.8 + 4.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 4.6, 0.52, 0.52, 16, '#c8734d', '#b05d3a', '#964a2b', 1.5);
        const tp = gridToScreen(0.96, 4.86, iso);
        ctx.fillStyle = '#4f9165';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(tp.x - 6, tp.y - 26, 9, 0, Math.PI * 2);
        ctx.arc(tp.x + 6, tp.y - 28, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
    });
  } else if (id === 'station') {
    items.push({
      depth: 0.7 + 1.3 + 2.2,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.3, 0.95, 2.1, 42, '#4f6e80', '#e8eef2', '#cfd9e0', isHl('station_ticket') ? 2.8 : 2);
        [1.65, 2.55].forEach((gy) => {
          const tp = gridToScreen(1.66, gy, iso);
          ctx.fillStyle = '#8ad4f5';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.fillRect(tp.x - 6, tp.y - 34, 12, 14);
          ctx.strokeRect(tp.x - 6, tp.y - 34, 12, 14);
        });
      },
    });
    items.push({
      depth: 3.4 + 1.6 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 3.3, 1.6, 1.9, 0.78, 28, '#e3e8eb', '#5b7c8c', '#446575', isHl('station_ekiin') ? 2.8 : 2);
      },
    });
    items.push({
      depth: 1.5 + 4.3,
      draw: () => {
        drawIsoBox(ctx, iso, 1.2, 4.1, 0.45, 0.95, 20, '#96a5b0', '#73828c', '#5b6870', 1.6);
        drawIsoBox(ctx, iso, 2.1, 4.1, 0.45, 0.95, 20, '#96a5b0', '#73828c', '#5b6870', 1.6);
      },
    });
  } else if (id === 'cityhall') {
    items.push({
      depth: 3.0 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 2.9, 1.55, 2.4, 0.8, 28, '#fffaf0', '#c7a47b', '#a8845d', isHl('cityhall_counter') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 28 }, 3.4, 1.7, 0.45, 0.45, 10, '#6fa38c', '#558771', '#426e5b', 1.3);
      },
    });
    items.push({
      depth: 0.7 + 1.8 + 1.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.8, 0.95, 1.7, 34, '#b8895c', '#996d44', '#7d5632', isHl('cityhall_info') ? 2.8 : 2);
      },
    });
    items.push({
      depth: 1.0 + 4.3 + 1.0,
      draw: () => {
        drawIsoBox(ctx, iso, 1.0, 4.2, 1.6, 0.75, 14, '#6d8ca3', '#526f85', '#40596b', 1.5);
      },
    });
  } else if (id === 'laundry') {
    items.push({
      depth: 0.7 + 1.1 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.1, 1.05, 2.75, 36, '#7cb7d6', '#f7fbff', '#dcebf2', isHl('laundry_wash') ? 2.8 : 2);
        [1.55, 2.45, 3.35].forEach((gy, idx) => {
          const dp = gridToScreen(1.76, gy, iso);
          ctx.fillStyle = '#bfe3f5';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(dp.x - 4, dp.y - 18, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const ang = timeSec * 4.5 + idx * 1.6;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(dp.x - 4, dp.y - 18, 5, ang, ang + Math.PI * 0.9);
          ctx.stroke();
        });
      },
    });
    items.push({
      depth: 3.4 + 1.9 + 1.3,
      draw: () => {
        drawIsoBox(ctx, iso, 3.2, 2.0, 1.6, 0.9, 24, '#e0b37e', '#bf8e5a', '#a37443', isHl('laundry_hana') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 24 };
        drawIsoBox(ctx, topIso, 3.5, 2.2, 0.55, 0.45, 8, '#f5c7d0', '#d9a0ac', '#bf8490', 1.3);
        drawIsoBox(ctx, topIso, 4.15, 2.25, 0.48, 0.42, 6, '#fff8e8', '#e3d5b8', '#c9ba9b', 1.3);
      },
    });
  } else if (id === 'bookstore') {
    items.push({
      depth: 0.7 + 1.2 + 2.9,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.2, 1.05, 2.8, 42, '#996a42', '#7d5432', '#664327', isHl('bookstore_shelves') ? 2.8 : 2);
        // Colorful book spines stacked across shelves
        ['#cf5843', '#4c8cb8', '#68a363', '#e5b342'].forEach((c, i) => {
          drawIsoBox(ctx, { ...iso, originY: iso.originY - 42 }, 0.85, 1.38 + i * 0.62, 0.7, 0.48, 8, c, c, '#4a2e20', 1.2);
        });
      },
    });
    items.push({
      depth: 3.2 + 1.6 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.2, 1.6, 1.9, 0.75, 28, '#e8cfa9', '#b88c5c', '#9c7347', isHl('bookstore_counter') ? 2.8 : 2);
      },
    });
  } else if (id === 'postoffice') {
    items.push({
      depth: 3.1 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.1, 0.8, 28, '#fffdf6', '#cf4d3a', '#a83c2c', isHl('postoffice_counter') ? 2.8 : 2);
        drawIsoBox(ctx, { ...iso, originY: iso.originY - 28 }, 3.4, 1.7, 0.5, 0.42, 9, '#d9cfc4', '#b8ada2', '#998e84', 1.3);
      },
    });
    items.push({
      depth: 0.7 + 1.7 + 1.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.7, 0.95, 1.7, 32, '#d8aa72', '#bd8c55', '#9c6e3c', isHl('postoffice_info') ? 2.8 : 2);
        drawIsoBox(ctx, iso, 0.75, 4.1, 0.65, 0.65, 28, '#cf4d3a', '#b53c2b', '#912d20', 1.5);
      },
    });
  } else if (id === 'ramen') {
    items.push({
      depth: 0.8 + 1.4 + 1.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.8, 1.55, 2.6, 0.82, 29, '#d9a46c', '#9e6238', '#7d4a28', isHl('ramen_bar') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 29 };
        // Steaming ramen bowls & broth pot
        drawIsoBox(ctx, topIso, 1.2, 1.75, 0.52, 0.46, 10, '#f2e8d5', '#cf4d3a', '#a83c2c', 1.3);
        const st = gridToScreen(1.46, 1.98, topIso);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.82)';
        ctx.lineWidth = 2.2;
        const ph = (timeSec * 1.6) % 1;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - 12 - ph * 18);
        ctx.lineTo(st.x + 4, st.y - 20 - ph * 18);
        ctx.stroke();
        ctx.restore();
      },
    });
    // Little wooden counter stools
    [1.15, 2.0, 2.85].forEach((sx) => {
      items.push({
        depth: sx + 2.8,
        draw: () => drawIsoBox(ctx, iso, sx, 2.7, 0.42, 0.42, 14, '#c95c3c', '#8c5633', '#734528', 1.3),
      });
    });
    items.push({
      depth: 3.9 + 1.0 + 0.9,
      draw: () => {
        drawIsoBox(ctx, iso, 3.9, 0.9, 1.1, 0.65, 28, '#e8cfa9', '#b88c5c', '#9c7347', isHl('ramen_menu') ? 2.8 : 2);
      },
    });
    items.push({
      depth: 0.7 + 3.8 + 1.3,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 3.8, 1.15, 1.2, 26, '#e5b880', '#b56e43', '#965630', isHl('ramen_rush_spot') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 26 };
        drawIsoBox(ctx, topIso, 0.88, 3.98, 0.42, 0.42, 8, '#fff7e8', '#cf4d3a', '#a83c2c', 1.3);
        drawIsoBox(ctx, topIso, 1.26, 4.46, 0.42, 0.42, 7, '#f2cc6c', '#d49a3c', '#b57e28', 1.3);
      },
    });
  } else if (id === 'bakery') {
    items.push({
      depth: 0.7 + 1.3 + 2.5,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.3, 1.15, 2.4, 28, '#ffe9b8', '#d9a46c', '#b88450', isHl('bakery_display') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 28 };
        // Fresh golden melonpan & croissants!
        [1.55, 2.2, 2.85].forEach((gy, i) => {
          drawIsoBox(ctx, topIso, 0.92, gy, 0.55, 0.42, 7, i % 2 === 0 ? '#e8aa54' : '#d48a42', '#bd7a2e', '#9c6220', 1.2);
        });
      },
    });
    items.push({
      depth: 3.3 + 1.6 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.3, 1.6, 1.8, 0.78, 28, '#fff7e6', '#d9a46c', '#b88450', isHl('bakery_counter') ? 2.8 : 2);
      },
    });
  } else if (id === 'sento') {
    // Steaming wooden-rimmed hot spring tub (お風呂)
    items.push({
      depth: 0.7 + 1.0 + 2.5,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.0, 2.1, 2.4, 22, '#6ec3de', '#c9a072', '#a67e52', isHl('sento_bath') ? 2.8 : 2);
        // Gentle rising steam wisps
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 3; i++) {
          const sp = gridToScreen(1.2 + i * 0.55, 1.8 + (i % 2) * 0.45, iso);
          const ph = (timeSec * 0.9 + i * 0.33) % 1;
          ctx.globalAlpha = (1 - ph) * 0.75;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y - 22 - ph * 26);
          ctx.quadraticCurveTo(sp.x + 6, sp.y - 34 - ph * 26, sp.x - 2, sp.y - 44 - ph * 26);
          ctx.stroke();
        }
        ctx.restore();
      },
    });
    items.push({
      depth: 3.5 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.4, 1.55, 1.7, 0.78, 28, '#e8d0aa', '#b88c5c', '#9c7347', isHl('sento_bandai') ? 2.8 : 2);
      },
    });
  } else if (id === 'office') {
    // Modern marble-and-steel reception desk
    items.push({
      depth: 3.0 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.0, 1.55, 2.1, 0.82, 28, '#f5f8fa', '#4e677a', '#3b5061', isHl('office_reception') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 28 };
        drawIsoBox(ctx, topIso, 3.3, 1.7, 0.55, 0.36, 9, '#d0e6f2', '#445a6b', '#334554', 1.3);
      },
    });
    // Lobby coffee lounge & modern sofa
    items.push({
      depth: 0.7 + 1.3 + 2.2,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.3, 1.1, 1.25, 24, '#6d8aa1', '#546f85', '#42596b', isHl('office_lounge') ? 2.8 : 2);
        drawIsoBox(ctx, iso, 0.75, 2.75, 0.95, 0.75, 32, '#e3eaef', '#c4d0d9', '#9fb0bd', isHl('office_lounge') ? 2.8 : 2);
      },
    });
    // 5-floor glass directory & business etiquette stand
    items.push({
      depth: 0.7 + 3.9 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 3.95, 0.95, 0.9, 34, '#c2dce8', '#4e677a', '#3b5061', isHl('office_board') ? 2.8 : 2);
      },
    });
  } else if (id === 'clothing') {
    // Colorful garment display rack (navy, camel, indigo, cream outfits!)
    items.push({
      depth: 0.7 + 1.2 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 1.2, 1.0, 2.7, 14, '#e8d0c0', '#c9a690', '#ad8a74', isHl('clothing_rack') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 14 };
        ['#375375', '#c98e4b', '#4a4e8c', '#c97b8c'].forEach((col, i) => {
          drawIsoBox(ctx, topIso, 0.92, 1.38 + i * 0.62, 0.64, 0.45, 24, col, col, '#4a2e20', 1.4);
        });
      },
    });
    // Boutique cashier counter
    items.push({
      depth: 3.1 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.0, 0.8, 28, '#fff7f8', '#c26b7c', '#9e5060', isHl('clothing_counter') ? 2.8 : 2);
      },
    });
    // Full-length fitting mirror stand
    items.push({
      depth: 0.7 + 4.1 + 1.0,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 4.1, 0.75, 0.85, 40, '#e0f2fa', '#c99762', '#a87848', isHl('clothing_mirror') ? 2.8 : 2);
      },
    });
  } else if (id === 'furniture') {
    // Cozy showroom sofa & oak coffee table display
    items.push({
      depth: 0.7 + 1.2 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.2, 1.25, 2.3, 22, '#6f9c88', '#527d6b', '#416656', isHl('furniture_showroom') ? 2.8 : 2);
        drawIsoBox(ctx, iso, 2.15, 1.85, 0.85, 1.15, 14, '#d9aa73', '#b3824d', '#94683b', isHl('furniture_showroom') ? 2.8 : 2);
      },
    });
    // Showroom cashier & design desk
    items.push({
      depth: 3.2 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.2, 1.55, 1.9, 0.8, 28, '#f5ebd8', '#4e7868', '#3c6153', isHl('furniture_counter') ? 2.8 : 2);
      },
    });
    // Wooden lamp & woven rug display corner
    items.push({
      depth: 0.7 + 4.0 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 4.0, 1.05, 0.95, 28, '#f7e5cf', '#c99762', '#a87848', isHl('furniture_lamp') ? 2.8 : 2);
      },
    });
  } else if (id === 'supermarket') {
    // Fresh produce & grocery aisle shelves
    items.push({
      depth: 0.7 + 1.1 + 2.9,
      draw: () => {
        drawIsoBox(ctx, iso, 0.7, 1.1, 1.15, 2.8, 22, '#f5e1bd', '#d97a26', '#b56118', isHl('super_aisle') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 22 };
        ['#e85a4a', '#74b557', '#f0c04a', '#5da3c9'].forEach((col, i) => {
          drawIsoBox(ctx, topIso, 0.85, 1.25 + i * 0.65, 0.75, 0.48, 8, col, col, '#4a2e20', 1.2);
        });
      },
    });
    // Supermarket cashier lane
    items.push({
      depth: 3.1 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.0, 0.82, 28, '#fffaf0', '#d97a26', '#b56118', isHl('super_counter') ? 2.8 : 2);
      },
    });
    // 100-Yen bargain bin (百均コーナー)
    items.push({
      depth: 0.7 + 4.0 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 4.05, 1.1, 0.95, 20, '#ffdf85', '#e5923c', '#bf7324', isHl('super_hyakkin') ? 2.8 : 2);
      },
    });
  } else if (id === 'electronics') {
    // Glowing gadget & home appliance showcase
    items.push({
      depth: 0.7 + 1.1 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.72, 1.15, 1.15, 2.75, 22, '#e3eef7', '#2f65a6', '#214a7d', isHl('elec_showcase') ? 2.8 : 2);
        const topIso = { ...iso, originY: iso.originY - 22 };
        drawIsoBox(ctx, topIso, 0.9, 1.35, 0.72, 0.62, 13, '#fffdf8', '#d6dde6', '#b8c4d1', 1.3); // Rice cooker
        drawIsoBox(ctx, topIso, 0.9, 2.2, 0.72, 0.62, 10, '#3a495c', '#293545', '#1d2633', 1.3); // Headphones/camera
        drawIsoBox(ctx, topIso, 0.9, 3.05, 0.72, 0.62, 15, '#f2e8dc', '#e07a42', '#bd5d2a', 1.3); // Mini heater
      },
    });
    // Electronics service & warranty counter
    items.push({
      depth: 3.1 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.0, 0.82, 28, '#f0f7ff', '#2f65a6', '#214a7d', isHl('elec_counter') ? 2.8 : 2);
      },
    });
    // Demo headphones & camera table
    items.push({
      depth: 0.7 + 4.0 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 4.05, 1.05, 0.95, 24, '#b8e2f5', '#2f65a6', '#1f497a', isHl('elec_demo') ? 2.8 : 2);
      },
    });
  } else if (id === 'bikeshop') {
    // Mamachari bicycle & outdoor sports display stand
    items.push({
      depth: 0.7 + 1.1 + 2.8,
      draw: () => {
        drawIsoBox(ctx, iso, 0.72, 1.15, 1.2, 2.65, 14, '#d9e8d5', '#468a62', '#326949', isHl('bike_rack') ? 2.8 : 2);
        // Cute display bike frame & wheels on top of platform
        const p1 = gridToScreen(1.3, 1.85, { ...iso, originY: iso.originY - 14 });
        const p2 = gridToScreen(1.3, 3.15, { ...iso, originY: iso.originY - 14 });
        ctx.save();
        ctx.strokeStyle = '#d95b42';
        ctx.lineWidth = 2.6;
        [p1, p2].forEach((bp) => {
          ctx.beginPath();
          ctx.arc(bp.x - 10, bp.y - 8, 7, 0, Math.PI * 2);
          ctx.arc(bp.x + 10, bp.y - 8, 7, 0, Math.PI * 2);
          ctx.moveTo(bp.x - 10, bp.y - 8);
          ctx.lineTo(bp.x, bp.y - 19);
          ctx.lineTo(bp.x + 10, bp.y - 8);
          ctx.stroke();
        });
        ctx.restore();
      },
    });
    // Bike repair & cashier counter
    items.push({
      depth: 3.1 + 1.55 + 1.2,
      draw: () => {
        drawIsoBox(ctx, iso, 3.1, 1.55, 2.0, 0.82, 28, '#f4f7f0', '#397351', '#28543a', isHl('bike_counter') ? 2.8 : 2);
      },
    });
    // Umbrella & running shoes rack
    items.push({
      depth: 0.7 + 4.0 + 1.1,
      draw: () => {
        drawIsoBox(ctx, iso, 0.75, 4.05, 1.05, 0.95, 24, '#e6f3fa', '#589974', '#3f7356', isHl('bike_gear') ? 2.8 : 2);
      },
    });
  }
}

function drawExitDoor(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  wallH: number,
  id: BuildingInteriorId,
  highlight: boolean
): void {
  const m0 = gridToScreen(4.65, 4.05, iso);
  const m1 = gridToScreen(5.75, 4.05, iso);
  const m2 = gridToScreen(5.75, 5.2, iso);
  const m3 = gridToScreen(4.65, 5.2, iso);
  drawPoly(ctx, [m0, m1, m2, m3], highlight ? '#f2cf8d' : '#a88464', INK, 1.8);

  const d0 = gridToScreen(5.82, 4.0, iso);
  const d1 = gridToScreen(5.82, 5.25, iso);
  const dh = wallH * 0.72;
  const doorColor =
    id === 'konbini'
      ? '#9ed4df'
      : id === 'cafe'
        ? '#9e623f'
        : id === 'clinic'
          ? '#82b59e'
          : id === 'station'
            ? '#5b7c8c'
            : id === 'cityhall'
              ? '#788996'
              : id === 'laundry'
                ? '#7cb7d6'
                : id === 'bookstore'
                  ? '#5c8568'
                  : id === 'postoffice'
                    ? '#cf4d3a'
                    : id === 'ramen'
                      ? '#b84232'
                      : id === 'bakery'
                        ? '#d98a3c'
                        : id === 'sento'
                          ? '#4c7b96'
                          : id === 'supermarket'
                            ? '#d97a26'
                            : id === 'electronics'
                              ? '#2f65a6'
                              : id === 'bikeshop'
                                ? '#397351'
                                : id === 'clothing'
                                  ? '#c26b7c'
                                  : id === 'furniture'
                                    ? '#4e7868'
                                    : '#788591';
  drawPoly(
    ctx,
    [{ x: d0.x, y: d0.y - dh }, { x: d1.x, y: d1.y - dh }, d1, d0],
    highlight ? '#ffdf91' : doorColor,
    highlight ? '#ffbe52' : INK,
    highlight ? 3 : 2.2
  );
}

function drawInteriorNpc(
  ctx: CanvasRenderingContext2D,
  iso: IsoOrigin,
  npc: {
    name: string;
    gx: number;
    gy: number;
    shirtColor: string;
    apronColor?: string;
    hairColor: string;
    capColor?: string;
    hasGlasses?: boolean;
  },
  timeSec: number,
  hasAlert = false
): void {
  const pos = gridToScreen(npc.gx, npc.gy, iso);
  const bob = Math.sin(timeSec * 2.8) * 1.3;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.fillStyle = 'rgba(74,46,32,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -bob);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = npc.shirtColor;
  ctx.beginPath();
  ctx.roundRect(-12, -43, 24, 27, 8);
  ctx.fill();
  ctx.stroke();

  if (npc.apronColor) {
    ctx.fillStyle = npc.apronColor;
    ctx.beginPath();
    ctx.roundRect(-8, -37, 16, 20, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#f5cfb0';
  ctx.beginPath();
  ctx.arc(0, -54, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = npc.hairColor;
  ctx.beginPath();
  ctx.arc(0, -58, 14.5, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (npc.capColor) {
    ctx.fillStyle = npc.capColor;
    ctx.beginPath();
    ctx.arc(0, -61, 14, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-13, -63, 26, 4.5);
    ctx.strokeRect(-13, -63, 26, 4.5);
  }

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-4.2, -53, 1.8, 0, Math.PI * 2);
  ctx.arc(4.2, -53, 1.8, 0, Math.PI * 2);
  ctx.fill();

  if (npc.hasGlasses) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-8, -56, 6.5, 5);
    ctx.strokeRect(1.5, -56, 6.5, 5);
    ctx.beginPath();
    ctx.moveTo(-1.5, -53.5);
    ctx.lineTo(1.5, -53.5);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, -49, 3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.font = '800 11px "Nunito", ui-rounded, system-ui, sans-serif';
  const tw = ctx.measureText(npc.name).width;
  const bw = tw + 16;
  ctx.fillStyle = '#fffdf6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -88, bw, 20, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(npc.name, 0, -78);

  if (hasAlert) {
    const bounce = Math.abs(Math.sin(timeSec * 4.2)) * 5;
    const ay = -104 - bounce;
    ctx.fillStyle = '#ffbe3b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, ay, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a1f10';
    ctx.font = '900 14px "Nunito", ui-rounded, system-ui, sans-serif';
    ctx.fillText('!', 0, ay + 0.5);
  }
  ctx.restore();
}

function drawInteriorTooltip(ctx: CanvasRenderingContext2D, iso: IsoOrigin, obj: InteriorObject): void {
  const pt = gridToScreen(obj.gx + obj.w * 0.5, obj.gy + obj.d * 0.5, iso);
  const label = `${obj.icon} ${obj.actionLabel}`;
  ctx.save();
  ctx.font = '800 13px "Nunito", ui-rounded, system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  const w = tw + 28;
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

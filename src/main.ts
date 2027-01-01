import './styles/main.css';
import type { GameState } from './types/game';
import { ROOM_OBJECTS } from './packs/jp/scenarios';
import { BUILDING_INTERIORS, type BuildingInteriorId } from './packs/jp/interiors';
import { isTownTileBlocked, TOWN_H, TOWN_LANDMARKS, TOWN_W } from './packs/jp/townMap';
import { clampWalkable, getIsoOrigin, screenToGrid } from './engine/isoMath';
import { findGridPath, type GridPoint } from './engine/pathfinding';
import { renderRoomScene, type PlayerVisual } from './engine/roomRenderer';
import { renderBuildingInterior } from './engine/interiorRenderer';
import { getTownIsoOrigin, renderTownScene } from './engine/townRenderer';
import { createInitialState, loadGame, saveGame } from './engine/state';
import { cozyAudio } from './engine/audio';
import { GameUI } from './ui/gameUI';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const uiLayer = document.getElementById('ui-layer') as HTMLElement;
const ctx = canvas.getContext('2d')!;

let state: GameState = loadGame() ?? createInitialState();
state.screen = 'title';
state.location = 'room';
cozyAudio.enabled = state.soundEnabled;

const player: PlayerVisual = {
  gx: 3.1,
  gy: 3.3,
  targetGx: 3.1,
  targetGy: 3.3,
  facingLeft: false,
  walkPhase: 0,
  isMoving: false,
  bubbleText: null,
  bubbleTimer: 0,
};

let camGx = 4.5;
let camGy = 5.4;
let townPath: GridPoint[] = [];
let pendingInteractId: string | null = null;
let hoveredId: string | null = null;
let nearId: string | null = null;
let stepSoundCooldown = 0;
let sceneFadeAlpha = 0;

const keysPressed = new Set<string>();

function isBuildingInterior(loc: GameState['location']): loc is BuildingInteriorId {
  return loc in BUILDING_INTERIORS;
}

function enterTown(spawnX = 3.2, spawnY = 6.2, bubble?: string): void {
  cozyAudio.playTap();
  state.location = 'town';
  canvas.setAttribute('aria-label', 'Peta kota Tokyo 2.5D isometrik yang dapat dieksplorasi');
  player.gx = spawnX;
  player.gy = spawnY;
  player.targetGx = spawnX;
  player.targetGy = spawnY;
  camGx = Math.max(3.6, Math.min(TOWN_W - 3.6, spawnX));
  camGy = Math.max(3.2, Math.min(TOWN_H - 3.0, spawnY));
  townPath = [];
  pendingInteractId = null;
  hoveredId = null;
  nearId = null;
  sceneFadeAlpha = 0.85;
  player.bubbleText =
    bubble ?? (state.weather === 'hujan' ? 'Hujan di luar, hati-hati jalan 🌧️' : 'Udara kota Tokyo segar! 🇯🇵');
  player.bubbleTimer = 3.0;
  saveGame(state);
  ui.render();
}

function enterRoom(): void {
  cozyAudio.playTap();
  state.location = 'room';
  canvas.setAttribute('aria-label', 'Ruangan apartemen 1K isometrik');
  player.gx = 4.0;
  player.gy = 4.2;
  player.targetGx = 4.0;
  player.targetGy = 4.2;
  townPath = [];
  pendingInteractId = null;
  hoveredId = null;
  nearId = null;
  sceneFadeAlpha = 0.85;
  player.bubbleText = 'Tadaima! Pulang ke kamar 1K 🏠';
  player.bubbleTimer = 2.6;
  saveGame(state);
  ui.render();
}

function enterBuilding(id: BuildingInteriorId): void {
  const def = BUILDING_INTERIORS[id];
  cozyAudio.playTap();
  state.location = id;
  canvas.setAttribute('aria-label', `Interior ${def.name} 2.5D isometrik`);
  player.gx = def.spawnX;
  player.gy = def.spawnY;
  player.targetGx = def.spawnX;
  player.targetGy = def.spawnY;
  townPath = [];
  pendingInteractId = null;
  hoveredId = null;
  nearId = null;
  sceneFadeAlpha = 0.85;
  player.bubbleText = def.welcomeBubble;
  player.bubbleTimer = 3.0;
  saveGame(state);
  ui.render();
}

function exitCurrentBuildingToTown(): void {
  if (isBuildingInterior(state.location)) {
    const def = BUILDING_INTERIORS[state.location];
    enterTown(def.exitTownX, def.exitTownY, `Keluar dari ${def.name}`);
  } else {
    enterTown(3.2, 6.2);
  }
}

function openRoomInteraction(objId: string): void {
  if (state.tutorialStep === 1) {
    state.tutorialStep = 2;
    saveGame(state);
  }
  switch (objId) {
    case 'futon':
      ui.openModal({ type: 'futon' });
      break;
    case 'desk':
      ui.openModal({ type: 'desk' });
      break;
    case 'kitchen':
      ui.openModal({ type: 'kitchen' });
      break;
    case 'board':
      ui.openModal({ type: 'board' });
      break;
    case 'door':
      enterTown(3.2, 6.2);
      break;
  }
}

function openBuildingInteriorInteraction(id: BuildingInteriorId, objId: string): void {
  const def = BUILDING_INTERIORS[id];
  const obj = def.objects.find((o) => o.id === objId);
  if (!obj) return;
  if (obj.action === 'exit_town') {
    exitCurrentBuildingToTown();
    return;
  }
  ui.handleInteriorAction(obj.action);
}

function openTownInteraction(lmId: string): void {
  const lm = TOWN_LANDMARKS.find((l) => l.id === lmId);
  if (!lm) return;
  if (lm.kind === 'apartment') {
    enterRoom();
    return;
  }
  if (lm.kind in BUILDING_INTERIORS) {
    enterBuilding(lm.kind as BuildingInteriorId);
    return;
  }
  ui.handleTownLandmark(lm);
}

const ui = new GameUI(uiLayer, state, {
  onBubble: (text: string) => {
    player.bubbleText = text;
    player.bubbleTimer = 3.2;
  },
  onStateReplaced: (newState: GameState) => {
    state = newState;
    state.location = 'room';
    cozyAudio.enabled = state.soundEnabled;
    cozyAudio.setBgmEnabled(state.bgmEnabled);
    player.gx = 3.1;
    player.gy = 3.3;
    player.targetGx = 3.1;
    player.targetGy = 3.3;
    player.isMoving = false;
    townPath = [];
    pendingInteractId = null;
    ui.setStateRef(state);
  },
  onQuickWalkTo: (objId: string) => {
    if (objId.startsWith('town_')) {
      if (state.location === 'room') {
        if (objId === 'town_apt') {
          player.bubbleText = 'Sudah di dalam Kamar 1K 🏠';
          player.bubbleTimer = 2.4;
          return;
        }
        enterTown(3.2, 6.2, 'Berjalan menuju tujuan di peta... 🗺️');
      } else if (isBuildingInterior(state.location)) {
        const curId = state.location;
        if (objId === `town_${curId}`) {
          player.bubbleText = 'Sudah di dalam gedung ini! ✨';
          player.bubbleTimer = 2.4;
          return;
        }
        exitCurrentBuildingToTown();
      }
      const lm = TOWN_LANDMARKS.find((l) => l.id === objId);
      if (!lm) return;
      townPath = findGridPath(player.gx, player.gy, lm.interactX, lm.interactY, TOWN_W, TOWN_H, isTownTileBlocked);
      pendingInteractId = lm.id;
      return;
    }

    if (state.location === 'room') {
      const obj = ROOM_OBJECTS.find((o) => o.id === objId);
      if (!obj) return;
      player.targetGx = obj.interactX;
      player.targetGy = obj.interactY;
      pendingInteractId = obj.id;
    } else if (isBuildingInterior(state.location)) {
      const def = BUILDING_INTERIORS[state.location];
      const obj = def.objects.find((o) => o.id === objId);
      if (!obj) return;
      player.targetGx = obj.interactX;
      player.targetGy = obj.interactY;
      pendingInteractId = obj.id;
    } else {
      const lm = TOWN_LANDMARKS.find((l) => l.id === objId);
      if (!lm) return;
      townPath = findGridPath(player.gx, player.gy, lm.interactX, lm.interactY, TOWN_W, TOWN_H, isTownTileBlocked);
      pendingInteractId = lm.id;
    }
  },
  onEnterTown: () => exitCurrentBuildingToTown(),
  onEnterRoom: () => enterRoom(),
  onSyncLocationAfterSleep: () => {
    if (state.location === 'room') {
      canvas.setAttribute('aria-label', 'Ruangan apartemen 1K isometrik');
      player.gx = 2.6;
      player.gy = 2.4;
      player.targetGx = 2.6;
      player.targetGy = 2.4;
      townPath = [];
      pendingInteractId = null;
      sceneFadeAlpha = 0.7;
    }
  },
});

function resizeCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function findRoomObjectAtGrid(gx: number, gy: number): string | null {
  for (const obj of ROOM_OBJECTS) {
    const pad = 0.45;
    if (
      gx >= obj.gridX - pad &&
      gx <= obj.gridX + obj.width + pad &&
      gy >= obj.gridY - pad &&
      gy <= obj.gridY + obj.depth + pad
    ) {
      return obj.id;
    }
  }
  return null;
}

function findBuildingObjectAtGrid(id: BuildingInteriorId, gx: number, gy: number): string | null {
  const def = BUILDING_INTERIORS[id];
  for (const obj of def.objects) {
    const pad = 0.45;
    if (gx >= obj.gx - pad && gx <= obj.gx + obj.w + pad && gy >= obj.gy - pad && gy <= obj.gy + obj.d + pad) {
      return obj.id;
    }
  }
  return null;
}

function findTownLandmarkAtGrid(gx: number, gy: number): string | null {
  for (const lm of TOWN_LANDMARKS) {
    const pad = 0.35;
    if (gx >= lm.gx - pad && gx <= lm.gx + lm.w + pad && gy >= lm.gy - pad && gy <= lm.gy + lm.d + pad) {
      return lm.id;
    }
  }
  return null;
}

function findNearestInteractive(): string | null {
  if (state.location === 'room') {
    let closest: string | null = null;
    let minDist = 1.35;
    for (const obj of ROOM_OBJECTS) {
      const d = Math.hypot(player.gx - obj.interactX, player.gy - obj.interactY);
      if (d < minDist) {
        minDist = d;
        closest = obj.id;
      }
    }
    return closest;
  }

  if (isBuildingInterior(state.location)) {
    const def = BUILDING_INTERIORS[state.location];
    let closest: string | null = null;
    let minDist = 1.35;
    for (const obj of def.objects) {
      const d = Math.hypot(player.gx - obj.interactX, player.gy - obj.interactY);
      if (d < minDist) {
        minDist = d;
        closest = obj.id;
      }
    }
    return closest;
  }

  let closest: string | null = null;
  let minDist = 1.45;
  for (const lm of TOWN_LANDMARKS) {
    const d = Math.hypot(player.gx - lm.interactX, player.gy - lm.interactY);
    if (d < minDist) {
      minDist = d;
      closest = lm.id;
    }
  }
  return closest;
}

canvas.addEventListener('pointermove', (e) => {
  if (state.screen !== 'playing' || ui.activeModal) {
    hoveredId = null;
    return;
  }
  if (state.location === 'room') {
    const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
    const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
    hoveredId = findRoomObjectAtGrid(gx, gy);
  } else if (isBuildingInterior(state.location)) {
    const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
    const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
    hoveredId = findBuildingObjectAtGrid(state.location, gx, gy);
  } else {
    const iso = getTownIsoOrigin(window.innerWidth, window.innerHeight, camGx, camGy);
    const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
    hoveredId = findTownLandmarkAtGrid(gx, gy);
  }
});

canvas.addEventListener('pointerdown', (e) => {
  if (state.screen !== 'playing' || ui.activeModal || state.endingReached) return;

  if (state.location === 'room') {
    const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
    const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);

    const clickedObjId = findRoomObjectAtGrid(gx, gy);
    if (clickedObjId) {
      const obj = ROOM_OBJECTS.find((o) => o.id === clickedObjId)!;
      cozyAudio.playTap();
      player.targetGx = obj.interactX;
      player.targetGy = obj.interactY;
      pendingInteractId = obj.id;
      return;
    }

    if (gx >= 0.4 && gx <= 5.8 && gy >= 0.4 && gy <= 5.8) {
      const clamped = clampWalkable(gx, gy);
      player.targetGx = clamped.gx;
      player.targetGy = clamped.gy;
      pendingInteractId = null;
    }
    return;
  }

  if (isBuildingInterior(state.location)) {
    const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
    const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
    const def = BUILDING_INTERIORS[state.location];
    const clickedObjId = findBuildingObjectAtGrid(state.location, gx, gy);
    if (clickedObjId) {
      const obj = def.objects.find((o) => o.id === clickedObjId)!;
      cozyAudio.playTap();
      player.targetGx = obj.interactX;
      player.targetGy = obj.interactY;
      pendingInteractId = obj.id;
      return;
    }

    if (gx >= 0.4 && gx <= 5.8 && gy >= 0.4 && gy <= 5.8) {
      const clamped = clampWalkable(gx, gy);
      player.targetGx = clamped.gx;
      player.targetGy = clamped.gy;
      pendingInteractId = null;
    }
    return;
  }

  // Expanded Town click-to-walk with A*
  const iso = getTownIsoOrigin(window.innerWidth, window.innerHeight, camGx, camGy);
  const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
  const clickedLmId = findTownLandmarkAtGrid(gx, gy);
  if (clickedLmId) {
    const lm = TOWN_LANDMARKS.find((l) => l.id === clickedLmId)!;
    cozyAudio.playTap();
    townPath = findGridPath(player.gx, player.gy, lm.interactX, lm.interactY, TOWN_W, TOWN_H, isTownTileBlocked);
    pendingInteractId = lm.id;
    return;
  }

  if (gx >= 0 && gx < TOWN_W && gy >= 0 && gy < TOWN_H) {
    cozyAudio.playTap();
    townPath = findGridPath(player.gx, player.gy, gx, gy, TOWN_W, TOWN_H, isTownTileBlocked);
    pendingInteractId = null;
  }
});

window.addEventListener('keydown', (e) => {
  if (state.screen !== 'playing' || ui.activeModal || state.endingReached) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    keysPressed.add(k);
    pendingInteractId = null;
    townPath = [];
  }
  if (k === 'e' || k === 'enter' || k === ' ') {
    const near = findNearestInteractive();
    if (near) {
      e.preventDefault();
      if (state.location === 'room') openRoomInteraction(near);
      else if (isBuildingInterior(state.location)) openBuildingInteriorInteraction(state.location, near);
      else openTownInteraction(near);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

let lastTime = performance.now();

function tick(now: number): void {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (sceneFadeAlpha > 0) {
    sceneFadeAlpha = Math.max(0, sceneFadeAlpha - dt * 2.4);
  }

  if (state.screen === 'playing' && !ui.activeModal && !state.endingReached) {
    let moveX = 0;
    let moveY = 0;
    if (keysPressed.has('w') || keysPressed.has('arrowup')) {
      moveX -= 1;
      moveY -= 1;
    }
    if (keysPressed.has('s') || keysPressed.has('arrowdown')) {
      moveX += 1;
      moveY += 1;
    }
    if (keysPressed.has('a') || keysPressed.has('arrowleft')) {
      moveX -= 1;
      moveY += 1;
    }
    if (keysPressed.has('d') || keysPressed.has('arrowright')) {
      moveX += 1;
      moveY -= 1;
    }

    const speed = state.location === 'town' ? 3.8 : 2.9;

    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      const nextGx = player.gx + (moveX / len) * speed * dt;
      const nextGy = player.gy + (moveY / len) * speed * dt;
      player.facingLeft = moveX - moveY < 0;

      if (state.location !== 'town') {
        const clamped = clampWalkable(nextGx, nextGy);
        player.gx = clamped.gx;
        player.gy = clamped.gy;
        player.targetGx = clamped.gx;
        player.targetGy = clamped.gy;
        player.isMoving = true;
      } else {
        const canX = !isTownTileBlocked(Math.floor(nextGx), Math.floor(player.gy));
        const canY = !isTownTileBlocked(Math.floor(player.gx), Math.floor(nextGy));
        if (canX) player.gx = Math.max(0.4, Math.min(TOWN_W - 0.4, nextGx));
        if (canY) player.gy = Math.max(0.4, Math.min(TOWN_H - 0.4, nextGy));
        player.isMoving = canX || canY;
      }
    } else if (state.location !== 'town') {
      const dx = player.targetGx - player.gx;
      const dy = player.targetGy - player.gy;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.08) {
        const step = Math.min(dist, speed * dt);
        player.gx += (dx / dist) * step;
        player.gy += (dy / dist) * step;
        player.facingLeft = dx - dy < 0;
        player.isMoving = true;
      } else {
        player.isMoving = false;
        if (pendingInteractId) {
          const objToOpen = pendingInteractId;
          pendingInteractId = null;
          if (state.location === 'room') openRoomInteraction(objToOpen);
          else if (isBuildingInterior(state.location)) openBuildingInteriorInteraction(state.location, objToOpen);
        }
      }
    } else {
      if (townPath.length > 0) {
        const wp = townPath[0];
        const dx = wp.x - player.gx;
        const dy = wp.y - player.gy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1) {
          const step = Math.min(dist, speed * dt);
          player.gx += (dx / dist) * step;
          player.gy += (dy / dist) * step;
          player.facingLeft = dx - dy < 0;
          player.isMoving = true;
        } else {
          player.gx = wp.x;
          player.gy = wp.y;
          townPath.shift();
        }
      } else {
        player.isMoving = false;
        if (pendingInteractId) {
          const lmToOpen = pendingInteractId;
          pendingInteractId = null;
          openTownInteraction(lmToOpen);
        }
      }
    }

    if (player.isMoving) {
      player.walkPhase += dt;
      stepSoundCooldown -= dt;
      if (stepSoundCooldown <= 0) {
        cozyAudio.playStep();
        stepSoundCooldown = 0.25;
      }
      if (state.tutorialStep === 0 && state.location === 'room') {
        state.tutorialStep = 1;
        saveGame(state);
        ui.render();
      }
    }

    nearId = findNearestInteractive();
  } else {
    player.isMoving = false;
  }

  // Smooth follow camera across the expanded 18x14 town
  if (state.location === 'town') {
    const desiredX = Math.max(3.2, Math.min(TOWN_W - 3.2, player.gx));
    const desiredY = Math.max(2.8, Math.min(TOWN_H - 2.6, player.gy));
    camGx += (desiredX - camGx) * Math.min(1, dt * 4.8);
    camGy += (desiredY - camGy) * Math.min(1, dt * 4.8);
  }

  if (player.bubbleTimer > 0) {
    player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);
    if (player.bubbleTimer === 0) player.bubbleText = null;
  }

  if (state.location === 'room') {
    renderRoomScene(ctx, window.innerWidth, window.innerHeight, state, player, hoveredId, nearId, now / 1000);
  } else if (isBuildingInterior(state.location)) {
    renderBuildingInterior(
      ctx,
      window.innerWidth,
      window.innerHeight,
      state.location,
      state,
      player,
      hoveredId,
      nearId,
      now / 1000
    );
  } else {
    renderTownScene(
      ctx,
      window.innerWidth,
      window.innerHeight,
      state,
      player,
      camGx,
      camGy,
      townPath,
      hoveredId,
      nearId,
      now / 1000
    );
  }

  if (sceneFadeAlpha > 0) {
    ctx.fillStyle = `rgba(74, 46, 32, ${sceneFadeAlpha})`;
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

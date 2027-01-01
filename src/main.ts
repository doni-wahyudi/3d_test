import './styles/main.css';
import type { GameState } from './types/game';
import { ROOM_OBJECTS } from './packs/jp/scenarios';
import { clampWalkable, getIsoOrigin, screenToGrid } from './engine/isoMath';
import { renderRoomScene, type PlayerVisual } from './engine/roomRenderer';
import { createInitialState, loadGame, saveGame } from './engine/state';
import { cozyAudio } from './engine/audio';
import { GameUI } from './ui/gameUI';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const uiLayer = document.getElementById('ui-layer') as HTMLElement;
const ctx = canvas.getContext('2d')!;

let state: GameState = loadGame() ?? createInitialState();
// Always start cleanly at title screen so user can pick Mulai Baru or Lanjutkan
state.screen = 'title';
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

let pendingInteractObjId: string | null = null;
let hoveredObjId: string | null = null;
let nearObjId: string | null = null;
let stepSoundCooldown = 0;

const keysPressed = new Set<string>();

function openObjectInteraction(objId: string): void {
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
      ui.openModal({ type: 'door' });
      break;
  }
}

const ui = new GameUI(uiLayer, state, {
  onBubble: (text: string) => {
    player.bubbleText = text;
    player.bubbleTimer = 3.2;
  },
  onStateReplaced: (newState: GameState) => {
    state = newState;
    cozyAudio.enabled = state.soundEnabled;
    player.gx = 3.1;
    player.gy = 3.3;
    player.targetGx = 3.1;
    player.targetGy = 3.3;
    player.isMoving = false;
    pendingInteractObjId = null;
    ui.setStateRef(state);
  },
  onQuickWalkTo: (objId: string) => {
    const obj = ROOM_OBJECTS.find((o) => o.id === objId);
    if (!obj) return;
    player.targetGx = obj.interactX;
    player.targetGy = obj.interactY;
    pendingInteractObjId = obj.id;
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

function findObjectAtGrid(gx: number, gy: number): string | null {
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

function findNearestObject(): string | null {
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

canvas.addEventListener('pointermove', (e) => {
  if (state.screen !== 'playing' || ui.activeModal) {
    hoveredObjId = null;
    return;
  }
  const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
  const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);
  hoveredObjId = findObjectAtGrid(gx, gy);
});

canvas.addEventListener('pointerdown', (e) => {
  if (state.screen !== 'playing' || ui.activeModal || state.endingReached) return;
  const iso = getIsoOrigin(window.innerWidth, window.innerHeight);
  const { gx, gy } = screenToGrid(e.clientX, e.clientY, iso);

  const clickedObjId = findObjectAtGrid(gx, gy);
  if (clickedObjId) {
    const obj = ROOM_OBJECTS.find((o) => o.id === clickedObjId)!;
    cozyAudio.playTap();
    player.targetGx = obj.interactX;
    player.targetGy = obj.interactY;
    pendingInteractObjId = obj.id;
    return;
  }

  // Otherwise walk to clicked floor position
  if (gx >= 0.4 && gx <= 5.8 && gy >= 0.4 && gy <= 5.8) {
    const clamped = clampWalkable(gx, gy);
    player.targetGx = clamped.gx;
    player.targetGy = clamped.gy;
    pendingInteractObjId = null;
  }
});

window.addEventListener('keydown', (e) => {
  if (state.screen !== 'playing' || ui.activeModal || state.endingReached) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    keysPressed.add(k);
    pendingInteractObjId = null;
  }
  if (k === 'e' || k === 'enter' || k === ' ') {
    const near = findNearestObject();
    if (near) {
      e.preventDefault();
      openObjectInteraction(near);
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

  if (state.screen === 'playing' && !ui.activeModal && !state.endingReached) {
    // Keyboard movement (isometric screen-aligned directions)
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

    const speed = 2.9;
    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      const next = clampWalkable(player.gx + (moveX / len) * speed * dt, player.gy + (moveY / len) * speed * dt);
      player.facingLeft = moveX - moveY < 0;
      player.gx = next.gx;
      player.gy = next.gy;
      player.targetGx = next.gx;
      player.targetGy = next.gy;
      player.isMoving = true;
    } else {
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
        if (pendingInteractObjId) {
          const objToOpen = pendingInteractObjId;
          pendingInteractObjId = null;
          openObjectInteraction(objToOpen);
        }
      }
    }

    if (player.isMoving) {
      player.walkPhase += dt;
      stepSoundCooldown -= dt;
      if (stepSoundCooldown <= 0) {
        cozyAudio.playStep();
        stepSoundCooldown = 0.28;
      }
      if (state.tutorialStep === 0) {
        state.tutorialStep = 1;
        saveGame(state);
        ui.render();
      }
    }

    nearObjId = findNearestObject();
  } else {
    player.isMoving = false;
  }

  if (player.bubbleTimer > 0) {
    player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);
    if (player.bubbleTimer === 0) player.bubbleText = null;
  }

  renderRoomScene(
    ctx,
    window.innerWidth,
    window.innerHeight,
    state,
    player,
    hoveredObjId,
    nearObjId,
    now / 1000
  );

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

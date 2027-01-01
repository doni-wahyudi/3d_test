export interface IsoOrigin {
  originX: number;
  originY: number;
  tileW: number;
  tileH: number;
}

export const ROOM_SIZE = 6; // 6x6 isometric grid

export function getIsoOrigin(canvasW: number, canvasH: number): IsoOrigin {
  // Responsive tile sizing so the 6x6 room fits nicely on both desktop & mobile portrait
  const minDim = Math.min(canvasW * 0.92, canvasH * 0.88);
  const tileW = Math.max(54, Math.min(118, minDim / 6.2));
  const tileH = tileW * 0.5;
  const originX = canvasW * 0.5;
  const originY = canvasH * 0.5 - tileH * 2.15;
  return { originX, originY, tileW, tileH };
}

export function gridToScreen(gx: number, gy: number, iso: IsoOrigin): { x: number; y: number } {
  const x = iso.originX + (gx - gy) * (iso.tileW * 0.5);
  const y = iso.originY + (gx + gy) * (iso.tileH * 0.5);
  return { x, y };
}

export function screenToGrid(sx: number, sy: number, iso: IsoOrigin): { gx: number; gy: number } {
  const dx = sx - iso.originX;
  const dy = sy - iso.originY;
  const halfW = iso.tileW * 0.5;
  const halfH = iso.tileH * 0.5;
  const gx = (dx / halfW + dy / halfH) * 0.5;
  const gy = (dy / halfH - dx / halfW) * 0.5;
  return { gx, gy };
}

export function clampWalkable(gx: number, gy: number): { gx: number; gy: number } {
  return {
    gx: Math.max(1.2, Math.min(ROOM_SIZE - 1.15, gx)),
    gy: Math.max(1.2, Math.min(ROOM_SIZE - 1.15, gy)),
  };
}

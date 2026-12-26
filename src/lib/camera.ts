/** Geometry of the scroll. World units: the painting is WORLD_HEIGHT high; x grows to the right (west is left). */
export const WORLD_HEIGHT = 1000;
export const UNIT = 120;
export const WORLD_WIDTH = 100 * UNIT;
export const LAMP_RADIUS = 215;
/** An arm's length, a street, a single figure. */
export const ZOOMS = [1, 1.6, 2.4] as const;

export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Camera {
  /** World point at the center of the view. */
  x: number;
  y: number;
  /** Index into ZOOMS. */
  zoom: number;
}

/** Story positions count from the right-hand (east) edge, because the scroll is read right to left. */
export function storyToWorldX(x: number): number {
  return WORLD_WIDTH - x * UNIT;
}

/** Screen pixels per world unit. At the first zoom level the painting fills the height of the view. */
export function scaleOf(camera: Camera, viewport: Viewport): number {
  return (viewport.height / WORLD_HEIGHT) * (ZOOMS[camera.zoom] ?? 1);
}

function clampAxis(center: number, visible: number, size: number): number {
  if (visible >= size) {
    return size / 2;
  }
  return Math.min(size - visible / 2, Math.max(visible / 2, center));
}

/** Keeps the view on the silk. */
export function clampCamera(camera: Camera, viewport: Viewport): Camera {
  const scale = scaleOf(camera, viewport);
  return {
    ...camera,
    x: clampAxis(camera.x, viewport.width / scale, WORLD_WIDTH),
    y: clampAxis(camera.y, viewport.height / scale, WORLD_HEIGHT),
  };
}

export function toWorld(screen: Point, camera: Camera, viewport: Viewport): Point {
  const scale = scaleOf(camera, viewport);
  return {
    x: camera.x + (screen.x - viewport.width / 2) / scale,
    y: camera.y + (screen.y - viewport.height / 2) / scale,
  };
}

/** Where the world's top left corner lands on the screen. */
export function originOf(camera: Camera, viewport: Viewport): Point {
  const scale = scaleOf(camera, viewport);
  return { x: viewport.width / 2 - camera.x * scale, y: viewport.height / 2 - camera.y * scale };
}

export function isInLamp(point: Point, lamp: Point, reach = LAMP_RADIUS): boolean {
  return Math.hypot(point.x - lamp.x, point.y - lamp.y) <= reach;
}

/** Moves the view just enough that a point is comfortably inside it. */
export function keepInView(camera: Camera, viewport: Viewport, point: Point, margin = 150): Camera {
  const scale = scaleOf(camera, viewport);
  const nudge = (center: number, visible: number, at: number) => {
    const room = Math.max(0, visible / 2 - margin);
    return Math.min(at + room, Math.max(at - room, center));
  };
  return clampCamera(
    {
      ...camera,
      x: nudge(camera.x, viewport.width / scale, point.x),
      y: nudge(camera.y, viewport.height / scale, point.y),
    },
    viewport,
  );
}

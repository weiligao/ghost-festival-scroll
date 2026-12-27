import { describe, expect, it } from "vitest";
import {
  clampCamera,
  isInLamp,
  keepInView,
  LAMP_RADIUS,
  originOf,
  scaleOf,
  storyToWorldX,
  toWorld,
  WORLD_WIDTH,
  type Camera,
} from "./camera";

const viewport = { width: 1200, height: 800 };
const camera: Camera = { x: 6000, y: 500, zoom: 1 };

describe("camera", () => {
  it("reads the scroll from the right, as it is unrolled", () => {
    expect(storyToWorldX(0)).toBe(WORLD_WIDTH);
    expect(storyToWorldX(100)).toBe(0);
  });

  it("finds the world point under the middle of the screen", () => {
    expect(toWorld({ x: 600, y: 400 }, camera, viewport)).toEqual({ x: 6000, y: 500 });
  });

  it("places the world so that the camera's point is in the middle", () => {
    const origin = originOf(camera, viewport);
    const scale = scaleOf(camera, viewport);
    expect(origin.x + camera.x * scale).toBeCloseTo(600);
    expect(origin.y + camera.y * scale).toBeCloseTo(400);
  });

  it("never shows anything beyond the ends of the silk", () => {
    const scale = scaleOf(camera, viewport);
    const left = clampCamera({ ...camera, x: -500 }, viewport);
    const right = clampCamera({ ...camera, x: WORLD_WIDTH + 500 }, viewport);
    expect(originOf(left, viewport).x).toBeCloseTo(0);
    expect(originOf(right, viewport).x + WORLD_WIDTH * scale).toBeCloseTo(viewport.width);
  });

  it("moves only as far as needed to keep a point in view", () => {
    expect(keepInView(camera, viewport, { x: 6010, y: 500 })).toEqual(camera);
    const far = { x: 9000, y: 500 };
    const moved = keepInView(camera, viewport, far);
    const onScreen = originOf(moved, viewport).x + far.x * scaleOf(moved, viewport);
    expect(onScreen).toBeGreaterThan(0);
    expect(onScreen).toBeLessThan(viewport.width);
  });

  it("lights what is inside the lamp and nothing else", () => {
    expect(isInLamp({ x: 100, y: 100 }, { x: 100 + LAMP_RADIUS - 1, y: 100 })).toBe(true);
    expect(isInLamp({ x: 100, y: 100 }, { x: 100 + LAMP_RADIUS + 1, y: 100 })).toBe(false);
  });
});

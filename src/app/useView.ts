"use client";

import { create } from "zustand";
import {
  clampCamera,
  keepInView,
  LAMP_RADIUS,
  scaleOf,
  storyToWorldX,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZOOMS,
  type Camera,
  type Point,
  type Viewport,
} from "@/lib/camera";
import { FIGURE_MIDDLE, figurePoint } from "./stage/figures";

export type Selection = { kind: "portrait" | "moment"; id: string };
export type Dialog = "papers" | "seen" | "help";

/** The two laborers at the dyke foot, where the father's first label is. */
const START: Camera = { x: storyToWorldX(70), y: WORLD_HEIGHT / 2, zoom: 0 };

interface ViewState {
  viewport: Viewport;
  camera: Camera;
  lamp: Point;
  lit: boolean;
  selection: Selection | null;
  dialog: Dialog | null;
  /** The death for which the player is choosing the earlier moment, if they are. */
  choosing: string | null;
  resize: (viewport: Viewport) => void;
  panBy: (dx: number, dy: number) => void;
  lookAt: (point: Point) => void;
  zoomTo: (zoom: number) => void;
  moveLamp: (point: Point) => void;
  toggleLamp: () => void;
  select: (selection: Selection | null) => void;
  /** Bring a figure into view and open it. */
  goTo: (selection: Selection) => void;
  open: (dialog: Dialog | null) => void;
  choose: (death: string | null) => void;
  reset: () => void;
}

export function middleOf(figure: string): Point {
  const { x, y } = figurePoint(figure);
  return { x, y: y - FIGURE_MIDDLE };
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const useView = create<ViewState>()((set, get) => ({
  viewport: { width: 1280, height: 800 },
  camera: START,
  lamp: { x: storyToWorldX(70), y: 640 },
  lit: false,
  selection: null,
  dialog: null,
  choosing: null,
  resize: (viewport) => {
    // The panel takes room from the scroll: keep the figure it is about in sight.
    const { camera, selection } = get();
    set({
      viewport,
      camera: selection ? keepInView(camera, viewport, middleOf(selection.id)) : clampCamera(camera, viewport),
    });
  },
  panBy: (dx, dy) => {
    const { camera, viewport } = get();
    set({ camera: clampCamera({ ...camera, x: camera.x + dx, y: camera.y + dy }, viewport) });
  },
  lookAt: ({ x, y }) => set({ camera: clampCamera({ ...get().camera, x, y }, get().viewport) }),
  zoomTo: (zoom) => {
    const { camera, viewport, lit, lamp } = get();
    const next = clamp(zoom, 0, ZOOMS.length - 1);
    const focus = lit ? lamp : camera;
    set({ camera: clampCamera({ x: focus.x, y: next === 0 ? WORLD_HEIGHT / 2 : focus.y, zoom: next }, viewport) });
  },
  moveLamp: ({ x, y }) => set({ lamp: { x: clamp(x, 0, WORLD_WIDTH), y: clamp(y, 0, WORLD_HEIGHT) } }),
  toggleLamp: () => {
    const { lit, camera, lamp, viewport } = get();
    const half = viewport.width / scaleOf(camera, viewport) / 2;
    // Light it where the player is looking, not where it was put out.
    const near = Math.abs(lamp.x - camera.x) < half - LAMP_RADIUS / 2;
    set({ lit: !lit, lamp: lit || near ? lamp : { x: camera.x, y: camera.y } });
  },
  select: (selection) => set({ selection }),
  goTo: (selection) => {
    const point = middleOf(selection.id);
    get().lookAt(point);
    set({ selection, dialog: null, lamp: point, lit: get().lit || selection.kind === "moment" });
  },
  open: (dialog) => set({ dialog }),
  choose: (choosing) => set({ choosing, lit: get().lit || choosing !== null }),
  reset: () =>
    set({ camera: clampCamera(START, get().viewport), lit: false, selection: null, dialog: null, choosing: null }),
}));

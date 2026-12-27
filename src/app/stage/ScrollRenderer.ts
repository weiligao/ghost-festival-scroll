// PixiJS builds shader code with eval unless told otherwise; the CSP forbids eval.
import "pixi.js/unsafe-eval";
import { Application, Container, Graphics, Sprite, Texture, TilingSprite } from "pixi.js";
import { backdropSvg } from "@/art/backdrop";
import { CINNABAR, type Tone } from "@/art/tone";
import {
  isInLamp,
  LAMP_RADIUS,
  originOf,
  scaleOf,
  storyToWorldX,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type Camera,
  type Point,
  type Viewport,
} from "@/lib/camera";
import { drawFigure, FIGURE_FRAME, FIGURE_MIDDLE, FIGURE_SCALE, figurePoint, svgUrl } from "./figures";

const PANEL = 1000;
const PANELS = WORLD_WIDTH / PANEL;
/** How gradually a settled stretch of landscape turns into the painted one, in world units. */
const BLEND = 120;
/** The flame flickers this often, in ms. A redraw for every screen refresh would only drain batteries. */
const FLICKER = 90;

export interface Picture {
  camera: Camera;
  viewport: Viewport;
  lamp: Point;
  lit: boolean;
  /** Figures seen in plain light. */
  surface: string[];
  /** Figures seen only in the horn's light. */
  truth: string[];
  /** Painted figures, which show as a stain under the horn. */
  stains: string[];
  /** Stretches of landscape that show the truth in plain light, in story units. */
  settled: { from: number; to: number }[];
  /** Red threads, each a list of figure ids in the order of the day. */
  threads: string[][];
}

async function rasterize(svg: string, width: number, height: number, density: number): Promise<HTMLCanvasElement> {
  const image = new Image();
  image.src = svgUrl(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** A fine weave with a little age, laid over everything. */
function silkTexture(): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    for (let i = 0; i < 256; i += 2) {
      context.fillStyle = `rgba(70,45,20,${0.03 + ((i * 7) % 5) * 0.008})`;
      context.fillRect(0, i, 256, 1);
      context.fillStyle = `rgba(255,248,225,${0.03 + ((i * 11) % 5) * 0.008})`;
      context.fillRect(i, 0, 1, 256);
    }
  }
  return Texture.from(canvas);
}

/** The lamp's edge: warm at the rim, dark just outside it. */
function glowTexture(): Texture {
  const size = 640;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const half = size / 2;
    const rim = half * (LAMP_RADIUS / (LAMP_RADIUS * 1.5));
    const glow = context.createRadialGradient(half, half, 0, half, half, half);
    const at = rim / half;
    glow.addColorStop(0, "rgba(255,196,110,0.10)");
    glow.addColorStop(at * 0.72, "rgba(255,190,100,0.05)");
    glow.addColorStop(at * 0.95, "rgba(255,170,70,0.42)");
    glow.addColorStop(at, "rgba(120,60,20,0.75)");
    glow.addColorStop(at * 1.08, "rgba(255,170,80,0.28)");
    glow.addColorStop(1, "rgba(255,170,80,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, size, size);
  }
  return Texture.from(canvas);
}

/** Paints the scroll on a canvas. Knows nothing of the rules: it is told what to show. */
export class ScrollRenderer {
  private readonly app = new Application();
  private readonly world = new Container();
  private readonly surfaceGround = new Container();
  private readonly surfaceThreads = new Graphics();
  private readonly surfaceFigures = new Container();
  private readonly dusk = new Graphics();
  private readonly truth = new Container();
  private readonly truthGround = new Container();
  private readonly shadows = new Container();
  private readonly truthFigures = new Container();
  private readonly hole = new Graphics();
  private readonly glow = new Sprite();
  private readonly figures = new Map<string, Promise<Texture>>();
  private readonly grounds = new Map<string, Sprite>();
  private readonly sprites = new Map<string, Sprite>();
  private readonly shades = new Map<string, Sprite>();
  private picture: Picture | null = null;
  private drawnThreads = "";
  private ready = false;
  private gone = false;
  private clock = 0;
  private drawnAt = 0;
  private queued = 0;
  private flicker: ReturnType<typeof setTimeout> | undefined;
  private readonly still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private readonly density = Math.min(window.devicePixelRatio, 2);

  async mount(host: HTMLElement): Promise<void> {
    await this.app.init({
      // Drawn only when something changes: see draw().
      autoStart: false,
      background: "#1d1511",
      antialias: true,
      autoDensity: true,
      resolution: this.density,
      width: host.clientWidth,
      height: host.clientHeight,
    });
    if (this.gone) {
      this.app.destroy(true);
      return;
    }
    host.appendChild(this.app.canvas);
    const weave = silkTexture();
    const silk = () => new TilingSprite({ texture: weave, width: WORLD_WIDTH, height: WORLD_HEIGHT });
    this.dusk.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: "#2a1a10", alpha: 0.34 });
    this.hole.circle(0, 0, LAMP_RADIUS).fill("#ffffff");
    this.glow.texture = glowTexture();
    this.glow.anchor.set(0.5);
    this.glow.width = LAMP_RADIUS * 3;
    this.glow.height = LAMP_RADIUS * 3;
    this.surfaceFigures.sortableChildren = true;
    this.truthFigures.sortableChildren = true;
    this.truth.addChild(this.truthGround, silk(), this.shadows, this.truthFigures);
    this.truth.mask = this.hole;
    this.world.addChild(
      this.surfaceGround,
      silk(),
      this.surfaceThreads,
      this.surfaceFigures,
      this.dusk,
      this.truth,
      this.hole,
      this.glow,
    );
    this.app.stage.addChild(this.world);
    this.ready = true;
    this.redraw();
  }

  show(picture: Picture): void {
    this.picture = picture;
    this.redraw();
  }

  destroy(): void {
    this.gone = true;
    cancelAnimationFrame(this.queued);
    clearTimeout(this.flicker);
    if (this.ready) {
      this.ready = false;
      this.app.destroy(true, { children: true });
    }
  }

  private redraw(): void {
    const picture = this.picture;
    if (!this.ready || !picture) {
      return;
    }
    const { width, height } = picture.viewport;
    if (this.app.screen.width !== width || this.app.screen.height !== height) {
      this.app.renderer.resize(width, height);
    }
    const scale = scaleOf(picture.camera, picture.viewport);
    const origin = originOf(picture.camera, picture.viewport);
    this.world.scale.set(scale);
    this.world.position.set(origin.x, origin.y);
    this.layGround(picture, scale);
    this.placeFigures(picture);
    this.drawThreads(picture.threads);
    for (const part of [this.dusk, this.truth, this.hole, this.glow]) {
      part.visible = picture.lit;
    }
    this.requestDraw();
  }

  private requestDraw(): void {
    if (this.ready && this.queued === 0) {
      this.queued = requestAnimationFrame((now) => this.draw(now));
    }
  }

  /** One frame. Asks for the next only while something is still moving. */
  private draw(now: number): void {
    this.queued = 0;
    clearTimeout(this.flicker);
    const passed = Math.min(100, now - this.drawnAt);
    this.drawnAt = now;
    this.clock += passed;
    const appearing = this.frame(passed);
    this.app.render();
    if (appearing) {
      this.requestDraw();
    } else if (this.picture?.lit && !this.still) {
      this.flicker = setTimeout(() => this.requestDraw(), FLICKER);
    }
  }

  /** Keeps the panels near the view and lets go of the rest, so a phone's memory holds. */
  private layGround(picture: Picture, scale: number): void {
    const half = picture.viewport.width / scale / 2;
    const first = Math.max(0, Math.floor((picture.camera.x - half) / PANEL) - 1);
    const last = Math.min(PANELS - 1, Math.floor((picture.camera.x + half) / PANEL) + 1);
    const wanted = new Set<string>();
    const settled = picture.settled.map((zone) => ({ left: storyToWorldX(zone.to), right: storyToWorldX(zone.from) }));
    for (let i = first; i <= last; i++) {
      const left = i * PANEL;
      const inside = settled.filter((zone) => zone.right + BLEND > left && zone.left - BLEND < left + PANEL);
      const surface = `paint:${i}:${inside.map((zone) => zone.left).join()}`;
      const truth = `ink:${i}`;
      wanted.add(surface).add(truth);
      this.panel(surface, this.surfaceGround, left, () => this.surfacePanel(left, inside));
      this.panel(truth, this.truthGround, left, () => this.panelCanvas("ink", left));
    }
    for (const [key, sprite] of this.grounds) {
      // A panel that is being replaced stays until its successor is painted.
      const replaced = [...wanted].some((other) => {
        const next = this.grounds.get(other);
        return next?.x === sprite.x && next.parent === sprite.parent && next.texture === Texture.EMPTY;
      });
      if (!wanted.has(key) && !replaced) {
        this.grounds.delete(key);
        sprite.destroy({ texture: sprite.texture !== Texture.EMPTY, textureSource: sprite.texture !== Texture.EMPTY });
      }
    }
  }

  private panel(key: string, layer: Container, left: number, paint: () => Promise<HTMLCanvasElement>): void {
    if (this.grounds.has(key)) {
      return;
    }
    const sprite = new Sprite(Texture.EMPTY);
    sprite.x = left;
    layer.addChild(sprite);
    this.grounds.set(key, sprite);
    void paint().then((canvas) => {
      if (sprite.destroyed) {
        return;
      }
      sprite.texture = Texture.from(canvas);
      // One unit wider than its place, so no seam shows between panels.
      sprite.width = PANEL + 1;
      sprite.height = WORLD_HEIGHT;
      this.redraw();
    });
  }

  private panelCanvas(tone: Tone, left: number): Promise<HTMLCanvasElement> {
    return rasterize(backdropSvg(tone, left, PANEL), PANEL, WORLD_HEIGHT, this.density > 1 ? 1.6 : 1.1);
  }

  /** The painted landscape, with settled stretches already showing the truth. */
  private async surfacePanel(left: number, settled: { left: number; right: number }[]): Promise<HTMLCanvasElement> {
    const canvas = await this.panelCanvas("paint", left);
    const context = canvas.getContext("2d");
    if (settled.length === 0 || !context) {
      return canvas;
    }
    const truth = await this.panelCanvas("ink", left);
    const cut = truth.getContext("2d");
    if (!cut) {
      return canvas;
    }
    const per = canvas.width / PANEL;
    const reveal = document.createElement("canvas");
    reveal.width = canvas.width;
    reveal.height = 1;
    const strip = reveal.getContext("2d");
    if (strip) {
      for (const zone of settled) {
        const from = (zone.left - BLEND / 2 - left) * per;
        const to = (zone.right + BLEND / 2 - left) * per;
        const gradient = strip.createLinearGradient(from, 0, to, 0);
        const edge = (BLEND * per) / (to - from);
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(edge, "rgba(0,0,0,1)");
        gradient.addColorStop(1 - edge, "rgba(0,0,0,1)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        strip.fillStyle = gradient;
        strip.fillRect(from, 0, to - from, 1);
      }
    }
    cut.globalCompositeOperation = "destination-in";
    cut.drawImage(reveal, 0, 0, canvas.width, canvas.height);
    context.drawImage(truth, 0, 0);
    return canvas;
  }

  private placeFigures(picture: Picture): void {
    const wanted = new Set<string>();
    const place = (id: string, layer: Container, prefix: string, alpha: number) => {
      const key = `${prefix}:${id}`;
      wanted.add(key);
      let sprite = this.sprites.get(key);
      if (!sprite) {
        sprite = this.figureSprite(id);
        sprite.alpha = prefix === "surface" && !this.still ? 0 : alpha;
        sprite.zIndex = figurePoint(id).y;
        layer.addChild(sprite);
        this.sprites.set(key, sprite);
      }
    };
    for (const id of picture.surface) {
      place(id, this.surfaceFigures, "surface", 1);
    }
    for (const id of picture.stains) {
      place(id, this.truthFigures, "stain", 0.2);
    }
    for (const id of picture.truth) {
      place(id, this.truthFigures, "truth", 1);
      if (!this.shades.has(id)) {
        const shade = this.figureSprite(id);
        shade.tint = "#000000";
        shade.alpha = 0.26;
        this.shadows.addChild(shade);
        this.shades.set(id, shade);
      }
    }
    for (const [key, sprite] of this.sprites) {
      if (!wanted.has(key)) {
        this.sprites.delete(key);
        sprite.destroy();
      }
    }
  }

  private figureSprite(id: string): Sprite {
    const sprite = new Sprite(Texture.EMPTY);
    const { x, y } = figurePoint(id);
    sprite.anchor.set(FIGURE_FRAME.anchorX, FIGURE_FRAME.anchorY);
    sprite.position.set(x, y);
    let texture = this.figures.get(id);
    if (!texture) {
      texture = rasterize(drawFigure(id), FIGURE_FRAME.width, FIGURE_FRAME.height, 1.6).then((canvas) =>
        Texture.from(canvas),
      );
      this.figures.set(id, texture);
    }
    void texture.then((drawn) => {
      if (!sprite.destroyed) {
        sprite.texture = drawn;
        sprite.scale.set((FIGURE_FRAME.width / drawn.width) * FIGURE_SCALE);
        this.requestDraw();
      }
    });
    return sprite;
  }

  private drawThreads(threads: string[][]): void {
    const key = JSON.stringify(threads);
    if (key === this.drawnThreads) {
      return;
    }
    this.drawnThreads = key;
    this.surfaceThreads.clear();
    for (const [index, thread] of threads.entries()) {
      // Each thread runs at its own height, so that they can be told apart where they meet.
      const lift = FIGURE_MIDDLE + ((index % 5) - 2) * 9;
      for (const [step, id] of thread.entries()) {
        const { x, y } = figurePoint(id);
        const before = thread[step - 1];
        if (before === undefined) {
          this.surfaceThreads.moveTo(x, y - lift);
          continue;
        }
        const from = figurePoint(before);
        const sag = 26 + Math.min(70, Math.abs(x - from.x) * 0.06);
        this.surfaceThreads.quadraticCurveTo((x + from.x) / 2, (y + from.y) / 2 - lift + sag, x, y - lift);
      }
      this.surfaceThreads.stroke({ color: CINNABAR, width: 2.4, alpha: 0.75 });
    }
  }

  /** What moves on its own: the flame, the shadows, and figures that are just appearing. True while any still are. */
  private frame(passed: number): boolean {
    const picture = this.picture;
    if (!picture) {
      return false;
    }
    let appearing = false;
    for (const [key, sprite] of this.sprites) {
      if (key.startsWith("surface") && sprite.alpha < 1 && sprite.texture !== Texture.EMPTY) {
        sprite.alpha = Math.min(1, sprite.alpha + passed / 900);
        appearing ||= sprite.alpha < 1;
      }
    }
    if (!picture.lit) {
      return appearing;
    }
    const flicker = this.still ? 1 : 1 + Math.sin(this.clock / 190) * 0.006 + Math.sin(this.clock / 71) * 0.004;
    const { lamp } = picture;
    this.hole.position.set(lamp.x, lamp.y);
    this.hole.scale.set(flicker);
    this.glow.position.set(lamp.x, lamp.y);
    for (const [id, shade] of this.shades) {
      const at = figurePoint(id);
      shade.visible = isInLamp(at, lamp, LAMP_RADIUS * 1.6);
      if (shade.visible && shade.texture !== Texture.EMPTY) {
        const size = Math.abs(shade.scale.x);
        // The shadow falls away from the flame and grows with the distance.
        const away = Math.max(-1.1, Math.min(1.1, (at.x - lamp.x) / LAMP_RADIUS));
        const long = 0.28 + 0.3 * Math.min(1, Math.abs(at.y - lamp.y) / LAMP_RADIUS);
        const down = at.y >= lamp.y ? -1 : 1;
        shade.scale.set(size, size * long * down);
        shade.skew.x = away * down * 1.05;
      }
    }
    return appearing;
  }
}

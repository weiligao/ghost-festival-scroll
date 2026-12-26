"use client";

import { useMemo, type PointerEvent } from "react";
import { backdropSvg } from "@/art/backdrop";
import { scaleOf, storyToWorldX, WORLD_HEIGHT, WORLD_WIDTH } from "@/lib/camera";
import { settledZones } from "@/lib/rules";
import { svgUrl } from "../stage/figures";
import { section, useGame } from "../useGame";
import { useView } from "../useView";

const percent = (x: number) => `${(x / WORLD_WIDTH) * 100}%`;

/** The whole length in miniature. Touch it to go there; places that have answered show their true colors. */
export function Minimap() {
  const { camera, viewport, lookAt } = useView();
  const progress = useGame();
  const painted = useMemo(() => svgUrl(backdropSvg("paint", 0, WORLD_WIDTH)), []);
  const true_ = useMemo(() => svgUrl(backdropSvg("ink", 0, WORLD_WIDTH)), []);
  const settled = settledZones(section, progress);
  const wide = Math.min(WORLD_WIDTH, viewport.width / scaleOf(camera, viewport));
  const here = section.zones.find((zone) => camera.x <= storyToWorldX(zone.from) && camera.x >= storyToWorldX(zone.to));

  const jump = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    lookAt({ x: ((event.clientX - box.left) / box.width) * WORLD_WIDTH, y: WORLD_HEIGHT / 2 });
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Place on the scroll, from west to east"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((camera.x / WORLD_WIDTH) * 100)}
      aria-valuetext={here?.name}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        jump(event);
      }}
      onPointerMove={(event) => {
        if (event.buttons > 0) {
          jump(event);
        }
      }}
      className="relative h-11 shrink-0 cursor-pointer touch-none overflow-hidden border-t-2 border-lacquer bg-silk"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser, nothing to optimize */}
      <img src={painted} alt="" draggable={false} className="absolute top-1/2 left-0 h-auto w-full -translate-y-1/2" />
      {section.zones
        .filter((zone) => settled.includes(zone.id))
        .map((zone) => (
          // eslint-disable-next-line @next/next/no-img-element -- drawn in the browser, nothing to optimize
          <img
            key={zone.id}
            src={true_}
            alt=""
            draggable={false}
            className="absolute top-1/2 left-0 h-auto w-full -translate-y-1/2"
            style={{
              clipPath: `inset(0 ${percent(WORLD_WIDTH - storyToWorldX(zone.from))} 0 ${percent(storyToWorldX(zone.to))})`,
            }}
          />
        ))}
      <div
        className="absolute inset-y-0 border-2 border-cinnabar bg-paper/25"
        style={{ left: percent(camera.x - wide / 2), width: percent(wide) }}
      />
    </div>
  );
}

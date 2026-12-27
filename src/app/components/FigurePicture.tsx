import { FIGURE_FRAME, drawFigure, svgUrl } from "../stage/figures";

/** A closer view of one figure. The words beside it say what it shows, so it is hidden from screen readers. */
export function FigurePicture({ id, className }: { id: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- drawn in the browser, nothing to optimize
    <img
      src={svgUrl(drawFigure(id))}
      width={FIGURE_FRAME.width}
      height={FIGURE_FRAME.height}
      alt=""
      className={className}
    />
  );
}

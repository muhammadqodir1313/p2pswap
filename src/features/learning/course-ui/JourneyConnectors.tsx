import { useLayoutEffect, useRef, useState } from "react";

type Segment = { d: string; reached: boolean };

/**
 * Curved connectors between the lesson nodes of one Journey list, measured from the rendered
 * nodes. Render it as the first child of a positioned container that also holds the list (an
 * SVG is not a valid list child); it measures its own parent. The SVG fills the container and
 * clips to it, so a path can never reach a sidebar or a
 * neighbouring control. Geometry is recalculated whenever the list resizes (viewport, fonts,
 * wrapping rows, outline toggle) and works for any number of nodes.
 */
export function JourneyConnectors({
  node = ".lr-node",
  version,
}: {
  /** Selector for one node inside each list item. */
  node?: string;
  /** Changes when nodes are added, removed or change state. */
  version: string;
}) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [segments, setSegments] = useState<Segment[]>([]);
  // The SVG's own ref is attached before this effect runs; a ref on the parent is not yet
  // (React attaches parent refs after child layout effects), so measure the SVG's parent.
  const svg = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const element = svg.current?.parentElement;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const origin = element.getBoundingClientRect();
      const width = element.clientWidth;
      const height = element.clientHeight;
      const clampX = (value: number) => Math.min(Math.max(value, 0), width);
      const clampY = (value: number) => Math.min(Math.max(value, 0), height);
      const points = [...element.querySelectorAll<HTMLElement>(`:scope > ol > li > ${node}`)]
        .filter((item) => item.offsetParent !== null)
        .map((item) => {
          const rect = item.getBoundingClientRect();
          return {
            x: clampX(rect.left - origin.left - element.clientLeft + rect.width / 2),
            y: clampY(rect.top - origin.top - element.clientTop + rect.height / 2),
            reached: item.closest("li")?.hasAttribute("data-reached") ?? false,
          };
        });
      const next: Segment[] = [];
      for (let index = 1; index < points.length; index += 1) {
        const from = points[index - 1]!;
        const to = points[index]!;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        // Same row: a gentle arc. Otherwise an S-curve that leaves and enters vertically,
        // which also handles wrapping rows and the winding single-column path.
        const d =
          Math.abs(dy) < 24
            ? `M${from.x} ${from.y} C${from.x + dx / 3} ${clampY(from.y + 18)} ${to.x - dx / 3} ${clampY(to.y + 18)} ${to.x} ${to.y}`
            : `M${from.x} ${from.y} C${from.x} ${from.y + dy / 2} ${to.x} ${to.y - dy / 2} ${to.x} ${to.y}`;
        next.push({ d, reached: from.reached && to.reached });
      }
      setBox((old) => (old.width === width && old.height === height ? old : { width, height }));
      setSegments(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    for (const item of element.querySelectorAll(":scope > ol, :scope > ol > li"))
      observer.observe(item);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [node, version]);

  return (
    <svg
      ref={svg}
      className="cu-connectors"
      aria-hidden="true"
      focusable="false"
      width={box.width}
      height={box.height}
      viewBox={`0 0 ${box.width || 1} ${box.height || 1}`}
    >
      {segments.map((segment, index) => (
        <path key={index} d={segment.d} data-reached={segment.reached || undefined} />
      ))}
    </svg>
  );
}

import { useMemo } from "react";

import { boundsOf, type Part } from "./art/blocks";

interface Props {
  parts: Part[];
  /** Leave it out when the text next to it already says it. */
  label?: string;
  className?: string;
  /** Another picture to take the size from, so that several line up. */
  sizeOf?: Part[];
  /** Nothing moves: for long lists. */
  still?: boolean;
}

/** A picture made of blocks. Its moving parts stand still for anyone who prefers less motion. */
export default function Art({ parts, label, className = "", sizeOf = parts, still = false }: Props) {
  const box = useMemo(() => boundsOf(sizeOf, 10).join(" "), [sizeOf]);
  return (
    <svg viewBox={box} className={`overflow-visible ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      {parts.map(({ shapes, motion, delay }, i) => (
        <g key={i} className={motion && !still ? `art-${motion}` : undefined} style={delay && !still ? { animationDelay: `-${delay}s` } : undefined}>
          {shapes.map(({ points, fill }, n) => (
            // The thin line in the same colour closes the gaps between faces.
            <polygon key={n} points={points.join(" ")} fill={fill} stroke={fill} strokeWidth={0.4} />
          ))}
        </g>
      ))}
    </svg>
  );
}

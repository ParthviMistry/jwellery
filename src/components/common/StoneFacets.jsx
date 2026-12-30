import React from "react";

// Four-pointed glints: [x, y, size, delay in seconds].
const glints = [
  [132, 72, 20, 0],
  [265, 134, 13, 1.6],
  [74, 236, 15, 2.7],
  [214, 208, 10, 3.6],
  [168, 322, 18, 4.4],
];

const glintPath = (x, y, size) => {
  const waist = size * 0.12;
  return `M${x} ${y - size}L${x + waist} ${y - waist}L${x + size} ${y}L${x + waist} ${y + waist}L${x} ${y + size}L${x - waist} ${y + waist}L${x - size} ${y}L${x - waist} ${y - waist}Z`;
};

// Line drawing of a brilliant-cut stone seen from above.
// "animated" makes it draw itself, turn slowly and catch the light. The styles are in index.css.
export default function StoneFacets({ className, animated = false }) {
  const point = (radius, step) => {
    const angle = (step * Math.PI) / 8;
    return [200 + radius * Math.cos(angle), 200 + radius * Math.sin(angle)];
  };
  const path = (points) =>
    `M${points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;
  const steps = Array.from({ length: 8 }, (_, index) => index * 2);

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      <g className={animated ? "stone-turn" : undefined}>
        <circle cx="200" cy="200" r="190" pathLength="1" />
        <path pathLength="1" d={path(steps.map((step) => point(90, step + 1)))} />
        {steps.map((step, index) => (
          <g key={step} style={animated ? { "--facet-delay": `${index * 0.75}s` } : undefined}>
            <path
              pathLength="1"
              d={path([
                point(90, step - 1),
                point(135, step),
                point(90, step + 1),
              ])}
            />
            <path
              pathLength="1"
              d={path([
                point(135, step),
                point(190, step + 1),
                point(90, step + 1),
              ])}
            />
            <path
              pathLength="1"
              d={path([point(135, step), point(190, step), point(190, step + 1)])}
            />
            <path
              pathLength="1"
              d={path([point(135, step), point(190, step - 1), point(190, step)])}
            />
          </g>
        ))}
      </g>
      {animated &&
        glints.map(([x, y, size, delay]) => (
          <path
            key={delay}
            d={glintPath(x, y, size)}
            stroke="none"
            className="stone-glint fill-white"
            style={{ animationDelay: `${delay + 1.5}s` }}
          />
        ))}
    </svg>
  );
}

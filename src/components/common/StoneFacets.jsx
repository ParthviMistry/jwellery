import React from "react";

// Line drawing of a brilliant-cut stone seen from above.
export default function StoneFacets({ className }) {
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
      <circle cx="200" cy="200" r="190" />
      <path d={path(steps.map((step) => point(90, step + 1)))} />
      {steps.map((step) => (
        <React.Fragment key={step}>
          <path
            d={path([
              point(90, step - 1),
              point(135, step),
              point(90, step + 1),
            ])}
          />
          <path
            d={path([
              point(135, step),
              point(190, step + 1),
              point(90, step + 1),
            ])}
          />
          <path
            d={path([point(135, step), point(190, step), point(190, step + 1)])}
          />
          <path
            d={path([point(135, step), point(190, step - 1), point(190, step)])}
          />
        </React.Fragment>
      ))}
    </svg>
  );
}

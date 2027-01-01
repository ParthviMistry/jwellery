import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const between = (min, max) => min + Math.random() * (max - min);

function drawStar(ctx, x, y, radius) {
  const tip = radius * 3;
  ctx.beginPath();
  ctx.moveTo(x, y - tip);
  ctx.quadraticCurveTo(x, y, x + tip, y);
  ctx.quadraticCurveTo(x, y, x, y + tip);
  ctx.quadraticCurveTo(x, y, x - tip, y);
  ctx.quadraticCurveTo(x, y, x, y - tip);
  ctx.fill();
}

// Gold dust that drifts upwards, plus small stars that trail the pointer.
// It fills its parent, which must be positioned. The text colour sets the dust colour.
export default function GoldDust({ className }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const canvas = canvasRef.current;
    const panel = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dust = [];
    let trail = [];
    let frame;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = panel.clientWidth;
      height = panel.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dust = Array.from({ length: Math.min(90, Math.round((width * height) / 9000)) }, () => ({
        x: between(0, width),
        y: between(0, height),
        radius: between(0.4, 2),
        speed: between(0.05, 0.3),
        phase: between(0, Math.PI * 2),
        twinkle: between(0.008, 0.028),
        isStar: Math.random() < 0.18,
      }));
    }

    function addToTrail(e) {
      if (trail.length >= 60) return;
      const box = panel.getBoundingClientRect();
      trail.push({
        x: e.clientX - box.left,
        y: e.clientY - box.top,
        driftX: between(-0.3, 0.3),
        driftY: between(0.1, 0.7),
        life: 1,
        radius: between(0.8, 2.2),
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(canvas).color;

      dust.forEach((speck) => {
        speck.phase += speck.twinkle;
        speck.y -= speck.speed;
        if (speck.y < -10) {
          speck.y = height + 10;
          speck.x = between(0, width);
        }
        const glow = 0.25 + 0.75 * Math.abs(Math.sin(speck.phase));
        if (speck.isStar) {
          ctx.globalAlpha = glow;
          drawStar(ctx, speck.x, speck.y, speck.radius * 1.6);
        } else {
          ctx.globalAlpha = glow * 0.8;
          ctx.beginPath();
          ctx.arc(speck.x, speck.y, speck.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      trail.forEach((star) => {
        star.life -= 0.025;
        star.x += star.driftX;
        star.y += star.driftY;
      });
      trail = trail.filter((star) => star.life > 0);
      trail.forEach((star) => {
        ctx.globalAlpha = star.life;
        drawStar(ctx, star.x, star.y, star.radius);
      });

      frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(panel);
    panel.addEventListener("pointermove", addToTrail);
    frame = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      panel.removeEventListener("pointermove", addToTrail);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    />
  );
}

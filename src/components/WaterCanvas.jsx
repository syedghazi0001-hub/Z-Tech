import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

/**
 * Lightweight 60fps 2D Canvas water-layer surface with interactive pressure ripples.
 * Renders drifting translucent caustic waves + expanding concentric pressure rings
 * wherever the user moves, hovers, clicks, or touches on the Hero section.
 */
const WaterCanvas = forwardRef(function WaterCanvas({ className = '' }, ref) {
  const canvasRef = useRef(null);
  const ripplesRef = useRef([]);
  const lastSpawnRef = useRef(0);

  const addRipple = (x, y, strength = 1) => {
    const ripples = ripplesRef.current;
    // Keep max ripple count small for silky 60fps on mobile
    if (ripples.length > 26) ripples.shift();
    ripples.push({
      x,
      y,
      r: 8,
      maxR: (120 + Math.random() * 65) * strength,
      speed: (2.1 + Math.random() * 0.9) * (strength > 1.1 ? 1.18 : 1),
      alpha: Math.min(0.55, 0.34 * strength),
      lineWidth: strength > 1.1 ? 2.4 : 1.7
    });
  };

  useImperativeHandle(ref, () => ({
    spawnRipple(clientX, clientY, strength = 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      const now = performance.now();
      if (strength <= 1 && now - lastSpawnRef.current < 45) return;
      lastSpawnRef.current = now;
      addRipple(x, y, strength);
      if (strength > 1.1) {
        setTimeout(() => addRipple(x, y, 0.85), 95);
        setTimeout(() => addRipple(x, y, 0.65), 195);
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId;
    let width = 0;
    let height = 0;
    let t = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawWaterWaveLayer = (yBase, amp, freq, phase, color, thickness) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = Math.max(18, Math.floor(width / 42));
      for (let x = 0; x <= width + step; x += step) {
        const y =
          yBase +
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 0.55 - phase * 0.7) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      // Specular shimmering water crest line
      ctx.beginPath();
      for (let x = 0; x <= width + step; x += step) {
        const y =
          yBase +
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 0.55 - phase * 0.7) * (amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.lineWidth = thickness;
      ctx.stroke();
    };

    const draw = () => {
      if (document.visibilityState === 'visible') {
        ctx.clearRect(0, 0, width, height);

        if (!prefersReduced) {
          t += 0.016;
          // 1. Subtle drifting caustic light bands across the entire hero
          const g1 = ctx.createRadialGradient(
            width * (0.3 + Math.sin(t * 0.35) * 0.14),
            height * (0.38 + Math.cos(t * 0.28) * 0.1),
            20,
            width * 0.3,
            height * 0.4,
            Math.max(width, height) * 0.55
          );
          g1.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
          g1.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
          g1.addColorStop(1, 'rgba(14, 165, 233, 0)');
          ctx.fillStyle = g1;
          ctx.fillRect(0, 0, width, height);

          const g2 = ctx.createRadialGradient(
            width * (0.72 + Math.cos(t * 0.31) * 0.12),
            height * (0.58 + Math.sin(t * 0.25) * 0.1),
            10,
            width * 0.72,
            height * 0.58,
            Math.max(width, height) * 0.5
          );
          g2.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
          g2.addColorStop(0.5, 'rgba(14, 165, 233, 0.05)');
          g2.addColorStop(1, 'rgba(2, 132, 199, 0)');
          ctx.fillStyle = g2;
          ctx.fillRect(0, 0, width, height);

          // 2. Layered living translucent water surface waves
          drawWaterWaveLayer(height * 0.66, 14, 0.0055, t * 0.9, 'rgba(14, 165, 233, 0.075)', 1.2);
          drawWaterWaveLayer(height * 0.76, 18, 0.0044, -t * 0.75 + 1.4, 'rgba(56, 189, 248, 0.09)', 1.4);
          drawWaterWaveLayer(height * 0.86, 12, 0.0068, t * 1.15 + 2.6, 'rgba(7, 89, 133, 0.14)', 1.1);

          // 3. Occasional gentle ambient droplet ripple
          if (Math.random() < 0.012 && ripplesRef.current.length < 10) {
            addRipple(Math.random() * width, height * (0.25 + Math.random() * 0.65), 0.72);
          }
        }

        // 4. Interactive concentric water-pressure ripples on hover/click/touch
        const ripples = ripplesRef.current;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += rp.speed;
          const progress = rp.r / rp.maxR;
          if (progress >= 1) {
            ripples.splice(i, 1);
            continue;
          }
          const a = rp.alpha * (1 - progress) * (1 - progress);

          // Outer refractive crest
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(224, 242, 254, ${a.toFixed(3)})`;
          ctx.lineWidth = rp.lineWidth;
          ctx.stroke();

          // Soft inner aqua echo ring
          if (rp.r > 18) {
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r - 12, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(a * 0.65).toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }

          // Subtle glossy water bulge tint
          const rg = ctx.createRadialGradient(rp.x, rp.y, Math.max(1, rp.r - 22), rp.x, rp.y, rp.r);
          rg.addColorStop(0, 'rgba(186, 230, 253, 0)');
          rg.addColorStop(0.75, `rgba(186, 230, 253, ${(a * 0.22).toFixed(3)})`);
          rg.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
});

export default WaterCanvas;

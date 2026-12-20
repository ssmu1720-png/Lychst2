import { useEffect, useRef } from 'react';

interface FestiveSnowCanvasProps {
  intensity: 'full' | 'subtle' | 'off';
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  kind: 'soft' | 'gold' | 'crystal';
  rotation: number;
  rotSpeed: number;
}

export function FestiveSnowCanvas({ intensity }: FestiveSnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (intensity === 'off') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = intensity === 'full' ? 95 : 52;
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, (_, i) => {
      const kind: Snowflake['kind'] =
        i % 11 === 0 ? 'crystal' : i % 5 === 0 ? 'gold' : 'soft';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius:
          kind === 'crystal'
            ? 4.2 + Math.random() * 2.8
            : kind === 'gold'
              ? 1.1 + Math.random() * 1.9
              : 1.0 + Math.random() * 2.6,
        speedY: kind === 'crystal' ? 0.4 + Math.random() * 0.45 : 0.35 + Math.random() * 0.9,
        driftX: -0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        opacity:
          kind === 'crystal'
            ? 0.35 + Math.random() * 0.35
            : 0.25 + Math.random() * 0.55,
        kind,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.014,
      };
    });

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const drawCrystalFlake = (f: Snowflake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.strokeStyle = `rgba(241, 245, 249, ${f.opacity})`;
      ctx.lineWidth = 0.9;
      for (let arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -f.radius);
        ctx.moveTo(0, -f.radius * 0.55);
        ctx.lineTo(-f.radius * 0.28, -f.radius * 0.8);
        ctx.moveTo(0, -f.radius * 0.55);
        ctx.lineTo(f.radius * 0.28, -f.radius * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    };

    let tick = 0;
    const render = () => {
      animationFrameId = window.requestAnimationFrame(render);
      tick += 0.011;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.driftX + Math.sin(tick + f.phase) * 0.35;
        f.rotation += f.rotSpeed;

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        if (f.kind === 'crystal') {
          drawCrystalFlake(f);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle =
            f.kind === 'gold'
              ? `rgba(245, 208, 122, ${f.opacity * 0.9})`
              : `rgba(248, 250, 252, ${f.opacity})`;
          ctx.fill();
        }
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  if (intensity === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${
        intensity === 'full' ? 'opacity-90' : 'opacity-55'
      }`}
    />
  );
}

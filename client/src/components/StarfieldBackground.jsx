import React, { useEffect, useRef } from 'react';

export default function StarfieldBackground({ density = 140 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const stars = Array.from({ length: density }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.4 + Math.random() * 1.45,
      alpha: 0.25 + Math.random() * 0.75,
      speed: 0.04 + Math.random() * 0.14,
      twinkleSpeed: 0.006 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      hue:
        Math.random() > 0.75
          ? '#a5f3fc'
          : Math.random() > 0.5
            ? '#ddd6fe'
            : '#f8fafc',
    }));

    const ambientComets = [];
    let nextCometAt = performance.now() + 2500;

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      // Slowly drifting background stars
      for (const s of stars) {
        s.y -= s.speed;
        s.x += s.speed * 0.22;
        if (s.y < -4) s.y = height + 4;
        if (s.x > width + 4) s.x = -4;

        s.phase += s.twinkleSpeed;
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.hue;
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fill();
      }

      // Occasional ambient background shooting star
      if (now > nextCometAt) {
        ambientComets.push({
          x: Math.random() * width * 0.75,
          y: Math.random() * height * 0.35,
          vx: 8 + Math.random() * 5,
          vy: 4 + Math.random() * 3,
          life: 1,
          length: 90 + Math.random() * 60,
        });
        nextCometAt = now + 4500 + Math.random() * 6500;
      }

      for (let i = ambientComets.length - 1; i >= 0; i--) {
        const c = ambientComets[i];
        c.x += c.vx;
        c.y += c.vy;
        c.life -= 0.018;

        if (c.life <= 0) {
          ambientComets.splice(i, 1);
          continue;
        }

        const tailX = c.x - c.vx * (c.length / 10);
        const tailY = c.y - c.vy * (c.length / 10);
        const grad = ctx.createLinearGradient(c.x, c.y, tailX, tailY);
        grad.addColorStop(0, `rgba(224, 242, 254, ${c.life * 0.9})`);
        grad.addColorStop(0.4, `rgba(139, 92, 246, ${c.life * 0.45})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(c.x, c.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${c.life})`;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [density]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Nebula Glow Blobs */}
      <div
        style={{
          position: 'absolute',
          top: '-18%',
          left: '-10%',
          width: '55vw',
          height: '55vw',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '15%',
          right: '-12%',
          width: '52vw',
          height: '52vw',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.14) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-22%',
          left: '28%',
          width: '48vw',
          height: '48vw',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244, 114, 182, 0.08) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}

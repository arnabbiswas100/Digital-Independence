// components/ui/ParticleCanvas.jsx
import { useEffect, useRef } from 'react';

export default function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let W, H, animId;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const N = 80;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1 + 0.2,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      alpha: Math.random() * 0.4 + 0.1,
      color: Math.random() < 0.7 ? '0,245,255' : Math.random() < 0.5 ? '0,255,136' : '191,0,255',
    }));

    const stars = Array.from({ length: 4 }, () => newStar({}));
    function newStar(s) {
      s.x = Math.random() * W;
      s.y = Math.random() * H * 0.5;
      s.len = 65 + Math.random() * 100;
      s.speed = 3 + Math.random() * 4;
      s.alpha = 0;
      s.life = 0;
      s.maxLife = 50 + Math.random() * 55;
      s.angle = Math.PI / 6 + Math.random() * 0.3;
      return s;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Connections
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 85) {
            ctx.strokeStyle = `rgba(0,245,255,${0.04 * (1 - d / 85)})`;
            ctx.lineWidth = 0.4;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      // Particles
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
        ctx.fill();
      });

      // Shooting stars
      stars.forEach((s) => {
        s.life++;
        if (s.life < s.maxLife * 0.3) s.alpha = s.life / (s.maxLife * 0.3);
        else if (s.life > s.maxLife * 0.7) s.alpha = 1 - (s.life - s.maxLife * 0.7) / (s.maxLife * 0.3);
        else s.alpha = 1;
        if (s.life > s.maxLife) { newStar(s); return; }
        const ex = s.x + Math.cos(s.angle) * s.speed * s.life;
        const ey = s.y + Math.sin(s.angle) * s.speed * s.life;
        const sx = ex - Math.cos(s.angle) * s.len;
        const sy = ey - Math.sin(s.angle) * s.len;
        const g = ctx.createLinearGradient(sx, sy, ex, ey);
        g.addColorStop(0, 'rgba(0,245,255,0)');
        g.addColorStop(1, `rgba(0,245,255,${s.alpha * 0.75})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      });

      animId = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="particles" />;
}

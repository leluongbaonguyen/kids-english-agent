import { useState, useEffect, useRef } from 'react';
import {
  registerSubsystem,
  getEcoMode,
  subscribeLifecycle
} from '../services/resourceLifecycleManager.js';

export function Dynamic3DBackground({ activeTab, customBgConfig }) {
  const canvasRef = useRef(null);
  const [ecoMode, setEcoMode] = useState(() => getEcoMode());

  useEffect(() => {
    return subscribeLifecycle((snap) => {
      setEcoMode(snap.ecoMode);
    });
  }, []);

  const config = customBgConfig || {
    theme: 'auto',
    customUrl: '',
    customType: 'image',
    opacity: 0.85,
    blur: 0,
    speed: 1.0,
  };

  const effectiveTheme = config.theme === 'auto' ? (
    activeTab === 'dashboard' ? 'neonwaves' :
    activeTab === 'schedule' ? 'crystals3d' :
    activeTab === 'goals' ? 'aurora3d' :
    activeTab === 'summary' || activeTab === 'docs' ? 'cybergrid' : 'galaxy3d'
  ) : config.theme;

  useEffect(() => {
    // True Zero-Resource Sleep in Eco Mode or Custom Static Image
    if (ecoMode === 'eco') {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      const unsubEco = registerSubsystem({
        id: 'bg_canvas_3d',
        name: 'Đồ Họa Nền 3D Ambient Canvas',
        category: 'render',
        estMemoryMB: 14.0,
        canHibernate: true,
        initialState: 'sleeping'
      });
      return () => unsubEco();
    }

    if (config.theme === 'custom_image' && config.customUrl) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationFrameId = null;
    let isSleeping = document.hidden;
    let isScrolling = false;
    let scrollTimeout = null;
    const SCALE = 0.5;

    let width = Math.max(320, Math.floor(window.innerWidth * SCALE));
    let height = Math.max(240, Math.floor(window.innerHeight * SCALE));
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const particleCount = 12;
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width - width / 2,
        y: Math.random() * height - height / 2,
        z: Math.random() * 1000 + 1,
        radius: Math.random() * 1.4 + 0.6,
        color: ['#f472b6', '#c084fc', '#818cf8', '#38bdf8', '#fef08a'][i % 5],
        speedZ: (Math.random() * 1.4 + 0.4) * config.speed,
        angle: Math.random() * Math.PI * 2,
      });
    }

    let waveAngle = 0;
    let lastFrameTime = 0;
    const TARGET_FPS = 15;
    const FRAME_INTERVAL = 1000 / TARGET_FPS;

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const scheduleNext = () => {
      if (!isSleeping && !isScrolling && !document.hidden && animationFrameId === null) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const releaseCanvasMemory = () => {
      isSleeping = true;
      stopLoop();
      // Release backing GPU/RAM pixel buffer cleanly while sleeping
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    };

    const restoreCanvasAndWake = () => {
      if (!canvas || document.hidden) return;
      isSleeping = false;
      width = canvas.width = Math.max(320, Math.floor(window.innerWidth * SCALE));
      height = canvas.height = Math.max(240, Math.floor(window.innerHeight * SCALE));
      lastFrameTime = 0;
      scheduleNext();
    };

    const render = (timestamp) => {
      animationFrameId = null;
      if (isSleeping || isScrolling || document.hidden) return;

      if (timestamp - lastFrameTime < FRAME_INTERVAL) {
        scheduleNext();
        return;
      }
      lastFrameTime = timestamp;
      ctx.clearRect(0, 0, width, height);

      if (effectiveTheme === 'galaxy3d') {
        const cx = width / 2;
        const cy = height / 2;
        particles.forEach((p) => {
          p.z -= p.speedZ * 1.5;
          if (p.z <= 0) {
            p.z = 1000;
            p.x = Math.random() * width - width / 2;
            p.y = Math.random() * height - height / 2;
          }
          const k = 400 / p.z;
          const px = p.x * k + cx;
          const py = p.y * k + cy;
          if (px >= 0 && px <= width && py >= 0 && py <= height) {
            const size = Math.max(0.5, (1 - p.z / 1000) * p.radius * 2.5);
            const alpha = Math.min(1, (1 - p.z / 1000) * 0.9);
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.fill();
          }
        });
      } else if (effectiveTheme === 'neonwaves') {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.5;
        waveAngle += 0.02 * config.speed;
        const gridStep = 90;
        for (let x = 0; x < width; x += gridStep) {
          ctx.beginPath();
          for (let y = 0; y < height; y += 45) {
            const z = Math.sin(x * 0.005 + waveAngle) * Math.cos(y * 0.005 + waveAngle) * 35;
            const drawX = x + z * 0.3;
            const drawY = y + z * 0.5;
            if (y === 0) ctx.moveTo(drawX, drawY);
            else ctx.lineTo(drawX, drawY);
          }
          ctx.stroke();
        }
      } else if (effectiveTheme === 'aurora3d') {
        waveAngle += 0.01 * config.speed;
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, `hsla(${(waveAngle * 20) % 360}, 80%, 20%, 0.4)`);
        grad.addColorStop(0.5, `hsla(${(waveAngle * 20 + 90) % 360}, 80%, 15%, 0.3)`);
        grad.addColorStop(1, `hsla(${(waveAngle * 20 + 180) % 360}, 80%, 10%, 0.4)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (effectiveTheme === 'crystals3d') {
        waveAngle += 0.015 * config.speed;
        particles.forEach((p, idx) => {
          p.y -= 0.8 * config.speed;
          if (p.y < -height / 2) p.y = height / 2;
          const px = p.x + width / 2 + Math.sin(waveAngle + idx) * 20;
          const py = p.y + height / 2;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(waveAngle + idx);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.4;
          ctx.beginPath();
          ctx.moveTo(0, -p.radius * 5);
          ctx.lineTo(p.radius * 4, 0);
          ctx.lineTo(0, p.radius * 5);
          ctx.lineTo(-p.radius * 4, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      } else if (effectiveTheme === 'cybergrid') {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        waveAngle += 0.03 * config.speed;
        for (let i = 0; i < width; i += 60) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, height);
          ctx.stroke();
        }
        for (let j = (waveAngle * 30) % 60; j < height; j += 60) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(width, j);
          ctx.stroke();
        }
      }

      scheduleNext();
    };

    const handleResize = () => {
      if (!canvas || isSleeping) return;
      width = canvas.width = Math.max(320, Math.floor(window.innerWidth * SCALE));
      height = canvas.height = Math.max(240, Math.floor(window.innerHeight * SCALE));
    };

    const handleScroll = () => {
      isScrolling = true;
      stopLoop(); // Completely freeze RAF during scroll instead of rescheduling 60fps
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
        scheduleNext();
      }, 240);
    };

    const unregister = registerSubsystem({
      id: 'bg_canvas_3d',
      name: 'Đồ Họa Nền 3D Ambient Canvas',
      category: 'render',
      estMemoryMB: 14.0,
      canHibernate: true,
      initialState: isSleeping ? 'sleeping' : 'active',
      onIdle: () => {
        isSleeping = true;
        stopLoop();
      },
      onSleep: releaseCanvasMemory,
      onWake: restoreCanvasAndWake
    });

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (!isSleeping) scheduleNext();

    return () => {
      unregister();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
      stopLoop();
    };
  }, [effectiveTheme, config.speed, config.theme, config.customUrl, ecoMode]);

  if (ecoMode === 'eco') {
    return (
      <div
        className="no-print pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#070b16] via-[#090e1c] to-[#070a12]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        opacity: config.opacity !== undefined ? config.opacity : 0.85,
        filter: config.blur ? `blur(${config.blur}px)` : 'none',
      }}
    >
      {config.theme === 'custom_image' && config.customUrl ? (
        config.customType === 'video' ? (
          <video
            src={config.customUrl}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative h-full w-full overflow-hidden">
            <div
              className="absolute inset-0 flex h-full w-[200%] animate-horizontalPan"
              style={{
                backgroundImage: `url("${config.customUrl}")`,
                backgroundRepeat: 'repeat-x',
                backgroundSize: 'contain',
              }}
            />
          </div>
        )
      ) : (
        <canvas ref={canvasRef} className="h-full w-full block" />
      )}
    </div>
  );
}

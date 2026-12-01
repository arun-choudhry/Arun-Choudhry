import { useEffect, useRef } from 'react';

export type InteractiveDotCanvasProps = {
  particleCount?: number;
  interactionRadius?: number;
  strength?: number;
  colors?: readonly string[];
  className?: string;
};
//Particle
type Particle = {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  phaseSpeed: number;
  angleX: number;
  angleY: number;
  dash: boolean;
  color: string;
};

const defaultColors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#DADCE0'];
const canvasStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  display: 'block',
  pointerEvents: 'none',
  zIndex: 0,
} as const;

export default function InteractiveDotCanvas({
  particleCount = 150,
  interactionRadius = 120,
  strength = 0.65,
  colors = defaultColors,
  className = '',
}: InteractiveDotCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const context = canvas?.getContext('2d', { alpha: true });

    if (!canvas || !host || !context) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const palette = colors.length ? colors : defaultColors;
    const safeCount = Math.max(0, Math.floor(particleCount));
    const radius = Math.max(1, interactionRadius);
    const pull = Math.max(0, strength);
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let mobileLayout = window.matchMedia('(max-width: 720px)').matches;
    let inView = typeof IntersectionObserver === 'undefined';
    let reducedMotion = motionQuery.matches;
    let pointerX = 0;
    let pointerY = 0;
    let pointerActive = false;
    let frameId: number | null = null;
    let previousTime = 0;
    let elapsed = 0;

    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const isTextArea = (x: number, y: number, isMobile: boolean) => {
      if (isMobile) return y < height * 0.46;
      return x < width * 0.47 && y < height * 0.84;
    };

    const makeParticles = () => {
      particles = Array.from({ length: safeCount }, () => {
        let x = random(0, width);
        let y = random(0, height);
        let attempts = 0;

        while (isTextArea(x, y, mobileLayout) && attempts < 18) {
          x = random(0, width);
          y = random(0, height);
          attempts += 1;
        }

        const size = random(2, 4);
        const angle = random(-0.85, 0.85);

        return {
          originX: x,
          originY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          size,
          alpha: random(0.32, 0.68),
          phase: random(0, Math.PI * 2),
          phaseSpeed: random(0.00012, 0.00024),
          angleX: Math.cos(angle),
          angleY: Math.sin(angle),
          dash: Math.random() < 0.28,
          color: palette[Math.floor(Math.random() * palette.length)],
        };
      });
    };

    const paint = (animate: boolean, delta: number) => {
      context.clearRect(0, 0, width, height);
      context.lineCap = 'round';

      for (const particle of particles) {
        const driftX = animate ? Math.sin(elapsed * particle.phaseSpeed + particle.phase) * 1.6 : 0;
        const driftY = animate ? Math.cos(elapsed * particle.phaseSpeed * 0.82 + particle.phase) * 1.6 : 0;
        let targetX = particle.originX;
        let targetY = particle.originY;

        if (animate && pointerActive) {
          const dx = particle.x + driftX - pointerX;
          const dy = particle.y + driftY - pointerY;
          const distance = Math.hypot(dx, dy);

          if (distance < radius) {
            const falloff = 1 - distance / radius;
            const influence = falloff * falloff;
            const inverseDistance = distance > 0.001 ? 1 / distance : 1;
            const awayX = distance > 0.001 ? dx * inverseDistance : 1;
            const awayY = distance > 0.001 ? dy * inverseDistance : 0;
            const deflection = pull * 12 * influence;
            const swirl = pull * 3 * influence;
            targetX += awayX * deflection - awayY * swirl;
            targetY += awayY * deflection + awayX * swirl;
          }
        }

        if (animate) {
          particle.vx += (targetX - particle.x) * 0.018 * delta;
          particle.vy += (targetY - particle.y) * 0.018 * delta;
          const damping = Math.pow(0.82, delta);
          particle.vx *= damping;
          particle.vy *= damping;
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
        } else {
          particle.x = particle.originX;
          particle.y = particle.originY;
        }

        const drawX = particle.x + driftX;
        const drawY = particle.y + driftY;
        context.globalAlpha = particle.alpha;
        if (particle.dash) {
          context.strokeStyle = particle.color;
          context.lineWidth = particle.size * 0.7;
          context.beginPath();
          context.moveTo(drawX - particle.angleX * particle.size * 0.7, drawY - particle.angleY * particle.size * 0.7);
          context.lineTo(drawX + particle.angleX * particle.size * 0.7, drawY + particle.angleY * particle.size * 0.7);
          context.stroke();
        } else {
          context.fillStyle = particle.color;
          context.beginPath();
          context.arc(drawX, drawY, particle.size * 0.5, 0, Math.PI * 2);
          context.fill();
        }
      }

      context.globalAlpha = 1;
    };

    const canAnimate = () => !reducedMotion && inView && !document.hidden;

    const stop = () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
      previousTime = 0;
    };

    const tick = (time: number) => {
      frameId = null;
      if (!canAnimate()) return;

      const delta = previousTime === 0 ? 1 : Math.min(2.4, Math.max(0.5, (time - previousTime) / 16.667));
      previousTime = time;
      elapsed += delta * 16.667;
      paint(true, delta);
      frameId = requestAnimationFrame(tick);
    };

    const updateActivity = () => {
      if (canAnimate()) {
        if (frameId === null) frameId = requestAnimationFrame(tick);
      } else {
        stop();
        paint(false, 1);
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const nextWidth = rect.width;
      const nextHeight = rect.height;
      const nextPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const nextMobileLayout = window.matchMedia('(max-width: 720px)').matches;

      if (!nextWidth || !nextHeight) return;

      if (width && height && (width !== nextWidth || height !== nextHeight) && nextMobileLayout === mobileLayout) {
        const scaleX = nextWidth / width;
        const scaleY = nextHeight / height;
        for (const particle of particles) {
          particle.originX *= scaleX;
          particle.originY *= scaleY;
          particle.x *= scaleX;
          particle.y *= scaleY;
          particle.vx *= scaleX;
          particle.vy *= scaleY;
        }
      } else if (!particles.length || nextMobileLayout !== mobileLayout) {
        mobileLayout = nextMobileLayout;
        width = nextWidth;
        height = nextHeight;
        makeParticles();
      }

      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextPixelRatio;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      pointerActive = false;
      paint(false, 1);
      updateActivity();
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      pointerActive = true;
    };

    const resetPointer = () => {
      pointerActive = false;
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      updateActivity();
    };

    const handleVisibilityChange = () => updateActivity();

    const observer = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          updateActivity();
        }, { threshold: 0 });

    observer?.observe(host);
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    resizeObserver?.observe(host);
    window.addEventListener('resize', resize, { passive: true });
    host.addEventListener('pointermove', handlePointerMove, { passive: true });
    host.addEventListener('pointerleave', resetPointer, { passive: true });
    host.addEventListener('pointercancel', resetPointer, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);
    resize();

    return () => {
      stop();
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointermove', handlePointerMove);
      host.removeEventListener('pointerleave', resetPointer);
      host.removeEventListener('pointercancel', resetPointer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [particleCount, interactionRadius, strength, colors]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`interactive-dot-canvas${className ? ` ${className}` : ''}`}
      style={canvasStyle}
    />
  );
}

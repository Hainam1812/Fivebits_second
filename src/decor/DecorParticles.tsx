import React, { useEffect, useRef } from 'react';

const PARTICLE_COLORS = [
  '#E8C27A',
  '#34D3A0',
  '#62B6F7',
  '#A99BFF',
  '#FF8C6B',
  '#FF6B81',
];

const MAX_ACTIVE_PARTICLES = 40;
const BURST_THROTTLE_MS = 80;
const PARTICLES_PER_BURST = 10;

interface DecorParticlesProps {
  enabled: boolean;
  reducedMotion: boolean;
}

export const DecorParticles: React.FC<DecorParticlesProps> = ({ enabled, reducedMotion }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastBurstRef = useRef<number>(0);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!enabled || reducedMotion) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (document.hidden) return;
      const container = containerRef.current;
      if (!container) return;

      const now = performance.now();
      if (now - lastBurstRef.current < BURST_THROTTLE_MS) return;
      lastBurstRef.current = now;

      // Enforce max 40 active particles simultaneously
      while (container.childElementCount + PARTICLES_PER_BURST > MAX_ACTIVE_PARTICLES && container.firstElementChild) {
        container.removeChild(container.firstElementChild);
      }

      const x = e.clientX;
      const y = e.clientY;
      const frag = document.createDocumentFragment();
      const created: HTMLElement[] = [];

      for (let i = 0; i < PARTICLES_PER_BURST; i++) {
        const angle = (Math.PI * 2 * i) / PARTICLES_PER_BURST + (Math.random() - 0.5) * 0.45;
        const dist = 26 + Math.random() * 26;
        const dx = Math.round(Math.cos(angle) * dist);
        const dy = Math.round(Math.sin(angle) * dist);

        const dot = document.createElement('span');
        dot.className = 'decor-particle';
        dot.style.left = `${x}px`;
        dot.style.top = `${y}px`;
        dot.style.backgroundColor = PARTICLE_COLORS[i % PARTICLE_COLORS.length];
        dot.style.setProperty('--dx', `${dx}px`);
        dot.style.setProperty('--dy', `${dy}px`);

        frag.appendChild(dot);
        created.push(dot);
      }

      container.appendChild(frag);

      const tid = window.setTimeout(() => {
        timersRef.current.delete(tid);
        for (const el of created) {
          if (el.parentNode === container) {
            container.removeChild(el);
          }
        }
      }, 600);
      timersRef.current.add(tid);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach(id => window.clearTimeout(id));
      timersRef.current.clear();
      if (containerRef.current) {
        containerRef.current.textContent = '';
      }
    };
  }, [enabled, reducedMotion]);

  if (!enabled || reducedMotion) return null;

  return <div ref={containerRef} className="decor-particles" aria-hidden="true" />;
};

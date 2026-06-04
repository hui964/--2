// Mouse sparkle trail — emits a tiny floating shape on mousemove, fades & rises.
(function () {
  if (window.__sparkleInit) return;
  window.__sparkleInit = true;

  const layer = document.createElement('div');
  layer.id = 'sparkle-layer';
  Object.assign(layer.style, {
    position: 'fixed', inset: '0', pointerEvents: 'none',
    zIndex: '9998', overflow: 'hidden',
  });
  document.body.appendChild(layer);

  const SHAPES = ['🎵', '🎶', '♪', '♫', '🎼', '🎹', '🎺'];
  const COLORS = ['#FFD24D', '#FF6F8B', '#7BC4D6', '#9DD86E', '#B89FE5', '#FFB347'];

  let last = 0;
  const onMove = (e) => {
    const now = performance.now();
    if (now - last < 55) return;
    last = now;

    // Skip if user has reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const s = document.createElement('div');
    const useEmoji = Math.random() < 0.7;
    const size = 12 + Math.random() * 14;
    const dx = (Math.random() - 0.5) * 60;
    const dy = -30 - Math.random() * 50;
    const rot = (Math.random() - 0.5) * 360;

    if (useEmoji) {
      s.textContent = SHAPES[(Math.random() * SHAPES.length) | 0];
      s.style.fontSize = size + 'px';
    } else {
      // Tiny dot/heart shape
      Object.assign(s.style, {
        width: size * 0.5 + 'px',
        height: size * 0.5 + 'px',
        borderRadius: '50%',
        background: COLORS[(Math.random() * COLORS.length) | 0],
        boxShadow: '0 0 8px currentColor',
      });
    }

    Object.assign(s.style, {
      position: 'absolute',
      left: e.clientX + 'px',
      top: e.clientY + 'px',
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none',
      transition: 'transform 1.1s cubic-bezier(.2,.6,.3,1), opacity 1.1s ease-out',
      opacity: '1',
      willChange: 'transform, opacity',
      filter: 'drop-shadow(0 0 4px rgba(255,220,150,.6))',
    });

    layer.appendChild(s);

    // Trigger reflow then animate
    requestAnimationFrame(() => {
      s.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(.4)`;
      s.style.opacity = '0';
    });

    setTimeout(() => s.remove(), 1200);
  };

  // Click burst — bigger spray when clicking
  const onClick = (e) => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('div');
      const size = 14 + Math.random() * 14;
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      const dist = 40 + Math.random() * 60;
      s.textContent = SHAPES[(Math.random() * SHAPES.length) | 0];
      Object.assign(s.style, {
        position: 'absolute',
        left: e.clientX + 'px', top: e.clientY + 'px',
        fontSize: size + 'px',
        transform: 'translate(-50%, -50%) scale(.5)',
        transition: 'transform .9s cubic-bezier(.2,.7,.3,1), opacity .9s ease-out',
        opacity: '1', pointerEvents: 'none',
      });
      layer.appendChild(s);
      requestAnimationFrame(() => {
        s.style.transform = `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1) rotate(${(Math.random() - .5) * 360}deg)`;
        s.style.opacity = '0';
      });
      setTimeout(() => s.remove(), 950);
    }
  };

  // Effect-density tweak: respect window.__sparkleEnabled (default true)
  const enabled = () => window.__sparkleEnabled !== false;

  window.addEventListener('mousemove', (e) => { if (enabled()) onMove(e); }, { passive: true });
  window.addEventListener('click', (e) => { if (enabled()) onClick(e); }, { passive: true });
})();

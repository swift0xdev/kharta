/**
 * GPU-accelerated motion tokens and subtle DOM micro-interaction helpers.
 * Animates only transform/opacity, honors prefers-reduced-motion, and never blocks input.
 */

export const SHARED_MOTION_CSS = `
:root {
  --k-ease-out: cubic-bezier(0, 0, 0.2, 1);
  --k-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --k-ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --k-ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --k-dur-micro: 100ms;
  --k-dur-small: 180ms;
  --k-dur-med: 260ms;
  --k-dur-large: 360ms;
}

@keyframes k-rise-in {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes k-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes k-pulse-dot {
  0%, 100% {
    opacity: 0.9;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(1.22);
  }
}

.k-stagger-item {
  opacity: 0;
  animation: k-rise-in var(--k-dur-large) var(--k-ease-spring) forwards;
}

.k-press {
  transition: transform var(--k-dur-micro) var(--k-ease-out), border-color var(--k-dur-small) var(--k-ease-out), background-color var(--k-dur-small) var(--k-ease-out);
}
.k-press:active {
  transform: scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .k-stagger-item {
    opacity: 1 !important;
    transform: none !important;
  }
}
`;

export function animateCountUp(
  el: HTMLElement,
  target: number,
  options: { readonly durationMs?: number; readonly decimals?: number; readonly suffix?: string } = {}
): void {
  const decimals = options.decimals ?? 0;
  const suffix = options.suffix ?? "";
  const fmt = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

  if (
    typeof window === "undefined" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    !Number.isFinite(target)
  ) {
    el.textContent = fmt(target);
    return;
  }

  const duration = Math.min(900, Math.max(200, options.durationMs ?? 620));
  const start = performance.now();

  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = fmt(target * eased);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

"use client";

import { useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import Link from "next/link";

// Keep every actual hit target stationary. Only its visual content moves.
function motionAllowed() {
  return window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
}

export function MagneticLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !motionAllowed()) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--magnet-x", Math.max(-5, Math.min(5, (event.clientX - bounds.left - bounds.width / 2) * .09)) + "px");
    event.currentTarget.style.setProperty("--magnet-y", Math.max(-3, Math.min(3, (event.clientY - bounds.top - bounds.height / 2) * .12)) + "px");
  }
  function reset(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--magnet-x");
    event.currentTarget.style.removeProperty("--magnet-y");
  }
  return <a href={href} className={className} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}><span className="motion-magnet">{children}</span></a>;
}

export function VelocityArtworkLink({ href, children }: { href: string; children: ReactNode }) {
  const last = useRef<{x: number; y: number; time: number} | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);
  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !motionAllowed()) return;
    const el = event.currentTarget;
    const previous = last.current;
    last.current = {x: event.clientX, y: event.clientY, time: event.timeStamp};
    if (previous) {
      const dt = Math.max(8, event.timeStamp - previous.time);
      const clamp = (v: number) => Math.max(-2.5, Math.min(2.5, v));
      el.style.setProperty("--velocity-x", clamp(-(event.clientY - previous.y) / dt * 1.4) + "deg");
      el.style.setProperty("--velocity-y", clamp((event.clientX - previous.x) / dt * 1.4) + "deg");
    }
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      el.style.removeProperty("--velocity-x"); el.style.removeProperty("--velocity-y");
      last.current = null;
    }, 100);
  }
  function reset(event: PointerEvent<HTMLAnchorElement>) {
    clearTimeout(settle.current);
    last.current = null;
    event.currentTarget.style.removeProperty("--velocity-x");
    event.currentTarget.style.removeProperty("--velocity-y");
  }
  return <Link href={href} className="project-artwork-link motion-artwork" tabIndex={-1} aria-hidden="true" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>{children}</Link>;
}

// A single moving selection surface for pressed-button groups, including wrapped rows.
export function GlidingGroup({ className, label, children }: { className?: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const group = ref.current;
    if (!group) return;
    function sync() {
      if (!group) return;
      const selected = group.querySelector<HTMLElement>('button[aria-pressed="true"]');
      if (!selected) { group.removeAttribute("data-glide-ready"); return; }
      group.style.setProperty("--glide-x", selected.offsetLeft + "px");
      group.style.setProperty("--glide-y", selected.offsetTop + "px");
      group.style.setProperty("--glide-w", selected.offsetWidth + "px");
      group.style.setProperty("--glide-h", selected.offsetHeight + "px");
      group.setAttribute("data-glide-ready", "");
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(group, {subtree: true, attributes: true, attributeFilter: ["aria-pressed"]});
    const resize = new ResizeObserver(sync);
    resize.observe(group);
    group.querySelectorAll("button").forEach(el => resize.observe(el));
    return () => { observer.disconnect(); resize.disconnect(); };
  }, []);
  return <div ref={ref} role="group" aria-label={label} className={`motion-glide ${className || ""}`}>{children}</div>;
}

// Position origin in the dialog's own coordinate space after native modal layout.
export function showOriginModal(dialog: HTMLDialogElement, trigger: HTMLElement | null) {
  if (dialog.open) return;
  dialog.showModal();
  const box = { left: dialog.offsetLeft, top: dialog.offsetTop, width: dialog.offsetWidth, height: dialog.offsetHeight };
  const origin = trigger?.getBoundingClientRect();
  if (!origin || !box.width || !box.height) return;
  const x = origin.left + origin.width / 2 - box.left;
  const y = origin.top + origin.height / 2 - box.top;
  const percent = (n: number) => Math.min(100, Math.max(0, n)) + "%";
  dialog.style.setProperty("--dialog-origin-x", percent(x / box.width * 100));
  dialog.style.setProperty("--dialog-origin-y", percent(y / box.height * 100));
  dialog.style.setProperty("--dialog-enter-x", Math.max(-36, Math.min(36, (x - box.width / 2) * .12)) + "px");
  dialog.style.setProperty("--dialog-enter-y", Math.max(-36, Math.min(36, (y - box.height / 2) * .12)) + "px");
}

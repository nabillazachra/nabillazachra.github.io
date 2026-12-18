"use client";

import { useEffect, useRef, useState } from "react";

export function HoldReset({ onReset, className }: { onReset: () => void; className: string }) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fired = useRef(false);
  const [holding, setHolding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!confirming) return;
    const expiry = setTimeout(() => setConfirming(false), 5000);
    return () => clearTimeout(expiry);
  }, [confirming]);
  function stop() {
    clearTimeout(timer.current);
    setHolding(false);
  }
  function reset() {
    stop();
    setConfirming(false);
    onReset();
  }
  return <button type="button" className={className} data-holding={holding} data-confirming={confirming}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      fired.current = false;
      setHolding(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => { fired.current = true; reset(); }, 650);
    }}
    onContextMenu={event => event.preventDefault()} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
    onBlur={() => { stop(); setConfirming(false); }}
    onKeyDown={event => { if (event.key === "Escape") { stop(); setConfirming(false); } }}
    onClick={event => {
      if (fired.current && event.detail !== 0) { fired.current = false; return; }
      if (confirming) reset(); else setConfirming(true);
    }}>
    <span>{confirming ? "Confirm reset" : "Reset tokens ↺"}</span>
    <small>{confirming ? "Activate again to reset · Esc to cancel" : "Hold or activate twice"}</small>
  </button>;
}

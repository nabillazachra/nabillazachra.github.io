"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { showOriginModal } from "./craft-motion";
import styles from "./command-palette.module.css";

const destinations = [
  ["Home", "/"], ["Selected work", "/#work"], ["About & experience", "/#about"],
  ["Contact", "/#contact"], ["Nucleus Design", "/work/nucleus-design"],
  ["The Lab", "/lab"], ["Component playground", "/lab#components"],
  ["Skill map", "/lab#skills"], ["Design archive", "/lab#archive"],
  ["Recruiter brief", "/lab#recruiter"], ["Portfolio search", "/lab#evidence"], ["Colophon & release notes", "/lab#colophon"],
];

export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const filtered = destinations.filter(([label]) => label.toLowerCase().includes(query.trim().toLowerCase()));
  function open() {
    if (dialog.current && !dialog.current.open) {
      showOriginModal(dialog.current, trigger.current);
      input.current?.focus();
    }
  }
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else if (dialog.current) { showOriginModal(dialog.current, trigger.current); input.current?.focus(); }
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
  return (
    <>
      <button className={styles.trigger} ref={trigger} type="button" onClick={open} aria-label="Open quick navigation" aria-keyshortcuts="Meta+K Control+K"><span aria-hidden="true">⌕</span><span className={styles.shortcut}>⌘ K</span></button>
      <dialog ref={dialog} className={`${styles.dialog} motion-origin-dialog`} aria-labelledby="command-title" onKeyDownCapture={event => { if (event.key === "Escape") { event.preventDefault(); dialog.current?.close(); } }} onClose={() => { setQuery(""); trigger.current?.focus(); }}>
        <header><h2 id="command-title">Quick navigation</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Close navigation">×</button></header>
        <label className={styles.label} htmlFor="command-search">Search destinations</label>
        <input id="command-search" ref={input} value={query} onChange={event => setQuery(event.target.value)} placeholder="Type to filter…" type="search" />
        <ul aria-label="Matching destinations">{filtered.map(([label, href]) => <li key={href} className="motion-content-enter"><Link href={href} onClick={() => dialog.current?.close()}>{label}<span aria-hidden="true">↗</span></Link></li>)}</ul>
        {!filtered.length && <p role="status">No matching destinations.</p>}
        <p className={styles.hint}>Tab to navigate · Enter to open · Escape to close</p>
      </dialog>
    </>
  );
}

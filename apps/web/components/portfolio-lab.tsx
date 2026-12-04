"use client";

import { useState } from "react";
import styles from "@/app/lab/lab.module.css";

const colors = [
  { label: "Ink", value: "#121211" },
  { label: "Orange", value: "#ad3800" },
  { label: "Blue", value: "#174c91" },
  { label: "Green", value: "#175c43" },
];

export function ComponentLab() {
  const [color, setColor] = useState(colors[0].value);
  const [radius, setRadius] = useState(8);
  const [size, setSize] = useState(16);
  const [elevation, setElevation] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div className={styles.experiment}>
      <div className={styles.controls}>
        <label>Color<select value={color} onChange={(event) => setColor(event.target.value)}>{colors.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>Radius: {radius}px<input type="range" min={0} max={32} value={radius} onChange={event => setRadius(Number(event.target.value))} /></label>
        <label>Text: {size}px<input type="range" min={14} max={22} value={size} onChange={event => setSize(Number(event.target.value))} /></label>
        <label className={styles.toggle}><input type="checkbox" checked={elevation} onChange={event => setElevation(event.target.checked)} /> Elevation</label>
        <button className={styles.reset} type="button" onClick={() => { setColor(colors[0].value); setRadius(8); setSize(16); setElevation(false); setCount(0); }}>Reset controls</button>
      </div>
      <div className={styles.stage}>
        <p className="mono-label">Live preview / Button</p>
        <button className={styles.demo} type="button" style={{ backgroundColor: color, borderRadius: radius, fontSize: size, boxShadow: elevation ? "0 8px 18px #12121130" : "none" }} onClick={() => setCount(value => value + 1)}>Try the interaction <span aria-hidden="true">↗</span></button>
        <p aria-live="polite">Activated {count} {count === 1 ? "time" : "times"}</p>
        <code className={styles.token}>radius: {radius}px; font-size: {size}px; background: {color};</code>
      </div>
    </div>
  );
}

const skills = [
  { name: "Business", detail: "Requirements, stakeholder alignment and operational workflows.", evidence: "/#about" },
  { name: "Systems", detail: "System logic, process mapping and technical feasibility.", evidence: "/#about" },
  { name: "Research", detail: "User research, usability testing and evidence-led decisions.", evidence: "/work/ferizy-usability-testing" },
  { name: "Experience", detail: "Information architecture, interaction design and interface design.", evidence: "/#work" },
  { name: "Engineering", detail: "Design systems, component thinking and implementation collaboration.", evidence: "/work/nucleus-design" },
];

export function SkillMap() {
  const [active, setActive] = useState(0);
  const selected = skills[active];
  return (
    <div className={styles.map}>
      <div className={styles.nodes} aria-label="Select a discipline">
        {skills.map((skill, index) => <button type="button" key={skill.name} aria-pressed={active === index} onClick={() => setActive(index)}><span className="mono-label">0{index + 1}</span>{skill.name}</button>)}
      </div>
      <div className={styles.detail} aria-live="polite"><p className="mono-label">Connected capability</p><h3>{selected.name}</h3><p>{selected.detail}</p><a className="text-link" href={selected.evidence}>View related work ↗</a></div>
    </div>
  );
}

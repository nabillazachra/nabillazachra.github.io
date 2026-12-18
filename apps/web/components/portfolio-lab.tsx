"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { GlidingGroup } from "./craft-motion";
import { HoldReset } from "./hold-reset";
import styles from "@/app/lab/lab.module.css";

const palettes = [
  { label:"Nucleus", brand:"#EF4824", action:"#B83B24", hover:"#96321F", soft:"#FCEEE9", ink:"#8F2B16" },
  { label:"Ocean", brand:"#3868D5", action:"#2354B8", hover:"#173C8D", soft:"#E5EDFF", ink:"#173C8D" },
  { label:"Forest", brand:"#32885B", action:"#206344", hover:"#164B31", soft:"#E2F3E9", ink:"#164B31" },
];
const radii = [0,2,4,6,8,12,16,24];
const spaces = [8,12,16,20,24];
const defaults = { palette:0, radius:8, spacing:16, elevation:2, mode:"light" as "light" | "dark" };

export function ComponentLab() {
  const [state,setState] = useState(defaults);
  const [saved,setSaved] = useState(defaults);
  const [enabled,setEnabled] = useState(true);
  const [savedEnabled,setSavedEnabled] = useState(true);
  const [feedback,setFeedback] = useState("");
  const [copied,setCopied] = useState("");
  const [copying,setCopying] = useState(false);
  const p=palettes[state.palette];
  const dark=state.mode==="dark";
  const shadow=state.elevation===0?"none":dark?["","0 1px 0 rgb(0 0 0 / 35%)","0 1px 1px rgb(0 0 0 / 35%),0 0 1px rgb(0 0 0 / 55%)","0 2px 10px rgb(0 0 0 / 40%),0 0 2px rgb(0 0 0 / 50%)","0 4px 20px rgb(0 0 0 / 45%),0 0 3px rgb(0 0 0 / 40%)","0 8px 40px rgb(0 0 0 / 55%),0 0 4px rgb(0 0 0 / 40%)"][state.elevation]:["","0 1px 0 rgba(0,0,0,.05)","0 1px 1px rgba(0,0,0,.05),0 0 1px rgba(0,0,0,.25)","0 2px 10px rgba(0,0,0,.1),0 0 2px rgba(0,0,0,.2)","0 4px 20px rgba(0,0,0,.15),0 0 3px rgba(0,0,0,.1)","0 8px 40px rgba(0,0,0,.2),0 0 4px rgba(0,0,0,.1)"][state.elevation];
  const css = [":root {", "  /* Primitive */", "  --brand-500: "+p.brand+";", "  --radius: "+state.radius+"px;", "  --space: "+state.spacing+"px;", "  /* Semantic */", "  --action: "+p.action+";", "  --surface: "+(dark?"#1B2027":"#FFFFFF")+";", "  --text: "+(dark?"#F1F3F5":"#20242D")+";", "  --elevation: "+shadow+";", "}", "", "/* Component */", ".card {", "  padding: var(--space);", "  border-radius: var(--radius);", "  background: var(--surface);", "  box-shadow: var(--elevation);", "}"].join("\n");
  const preview = {"--preview-action":p.action,"--preview-hover":p.hover,"--preview-soft":dark?"#392923":p.soft,"--preview-ink":dark?"#FFAA92":p.ink,"--preview-radius":state.radius+"px","--preview-space":state.spacing+"px","--preview-shadow":shadow} as CSSProperties;
  function update<K extends keyof typeof defaults>(key:K,value:(typeof defaults)[K]) { setState(current=>({...current,[key]:value}));setCopied("");setFeedback(""); }
  async function copy(){setCopying(true);setCopied("");try { await navigator.clipboard.writeText(css);setCopied("Copied CSS."); } catch {setCopied("Copy manually from the code panel.");} finally {setCopying(false);}}
  return (
    <div className={styles.experiment}>
      <div className={styles.controls}>
        <div className={styles.panelHeading}>Control panel <span>01</span></div>
        <fieldset><legend>Brand theme</legend><div className={styles.palette}>{palettes.map((item,i)=><button key={item.label} type="button" aria-pressed={state.palette===i} onClick={()=>update("palette",i)}><i style={{background:item.action}}/>{item.label}</button>)}</div></fieldset>
        <label htmlFor="lab-radius">Corner radius <output aria-hidden="true">{state.radius}px</output><select id="lab-radius" aria-label="Corner radius" value={state.radius} onChange={e=>update("radius",Number(e.target.value))}>{radii.map(value=><option key={value} value={value}>{value}px</option>)}</select></label>
        <label htmlFor="lab-spacing">Spacing scale <output aria-hidden="true">{state.spacing}px</output><select id="lab-spacing" aria-label="Spacing scale" value={state.spacing} onChange={e=>update("spacing",Number(e.target.value))}>{spaces.map(value=><option key={value} value={value}>{value}px</option>)}</select></label>
        <label htmlFor="lab-elevation">Elevation <output aria-hidden="true">Level {state.elevation}</output><select id="lab-elevation" aria-label="Elevation" value={state.elevation} onChange={e=>update("elevation",Number(e.target.value))}>{[0,1,2,3,4,5].map(value=><option key={value} value={value}>{value===0?"None":"Level "+value}</option>)}</select></label>
        <fieldset><legend>Surface mode</legend><GlidingGroup className={styles.segment} label="Choose light or dark">{(["light","dark"] as const).map(mode=><button type="button" key={mode} aria-pressed={state.mode===mode} onClick={()=>update("mode",mode)}>{mode==="light"?"Light":"Dark"}</button>)}</GlidingGroup></fieldset>
        <HoldReset className={`${styles.reset} ${styles.holdReset}`} onReset={()=>{setState(defaults);setSaved(defaults);setEnabled(true);setSavedEnabled(true);setFeedback("Tokens reset.");setCopied("");}}/>
      </div>
      <div className={styles.stage} data-preview-theme={state.mode} style={preview}>
        <div className={styles.panelHeading}>Live components <span>02 / Preview</span></div>
        <div className={styles.specimen}>
          <div className={styles.specimenHead}><div><small>PROJECT / SYSTEM</small><h3>Design foundations</h3></div><span className={styles.status}>● Active</span></div>
          <p>One set of tokens, multiple interface patterns.</p>
          <label className={styles.progressLabel} htmlFor="lab-progress">Completion <strong>68%</strong></label>
          <progress id="lab-progress" value={68} max={100}/>
          <label className={styles.toggle}><input type="checkbox" role="switch" checked={enabled} onChange={e=>{setEnabled(e.target.checked);setFeedback("");}}/><span className={styles.switchTrack} aria-hidden="true"><i/></span> Include token sync preference</label>
          <div className={styles.specimenActions}><button className={styles.demo} data-confirmed={feedback==="Demo preferences saved."} type="button" onClick={()=>{setSaved({...state});setSavedEnabled(enabled);setFeedback("Demo preferences saved.");}}>Save changes <span className={styles.confirmIcon} aria-hidden="true"><i>↗</i><i>✓</i></span></button><button className={styles.previewSecondary} type="button" onClick={()=>{setState({...saved});setEnabled(savedEnabled);setFeedback("Restored last saved preferences.");setCopied("");}}>Cancel</button></div>
          <p className={styles.feedback} role="status">{feedback}</p>
        </div>
        <div className={styles.samples}><div><small>BADGE</small><span className={styles.status}>● In progress</span></div><div><small>AVATAR</small><span className={styles.avatar}>ND</span></div><div><small>INPUT</small><input aria-label="Example project name" placeholder="Project name"/></div></div>
      </div>
      <div className={styles.codePanel}>
        <div className={styles.panelHeading}>Generated CSS <span>03</span></div>
        <pre tabIndex={0}>{css}</pre>
        <button className={`${styles.reset} ${styles.copyButton}`} type="button" aria-busy={copying} data-confirmed={copied==="Copied CSS."} disabled={copying} onClick={copy}><span>{copying?"Copying…":"Copy CSS"}</span><span className={styles.confirmIcon} aria-hidden="true"><i>↗</i><i>✓</i></span>{copying&&<span className={styles.copyProgress} aria-hidden="true"/>}</button>
        <p role="status">{copied}</p>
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
      <GlidingGroup className={styles.nodes} label="Select a discipline">
        {skills.map((skill, index) => <button type="button" key={skill.name} aria-pressed={active === index} onClick={() => setActive(index)}><span className="mono-label">0{index + 1}</span>{skill.name}</button>)}
      </GlidingGroup>
      <div className={styles.detail} aria-live="polite"><div key={selected.name} className={styles.detailContent}><p className="mono-label">Connected capability</p><h3>{selected.name}</h3><p>{selected.detail}</p><Link className="text-link" href={selected.evidence}>View related work ↗</Link></div></div>
    </div>
  );
}

type Evidence = { title: string; summary: string; href: string; keywords: string };

export function PortfolioSearch({ entries }: { entries: Evidence[] }) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = entries.filter(item => terms.every(term => (item.title + " " + item.summary + " " + item.keywords).toLowerCase().includes(term)));
  return (
    <div className={styles.search}>
      <label htmlFor="portfolio-search">Find published portfolio evidence</label>
      <div className={styles.searchField}><span aria-hidden="true">⌕</span><input id="portfolio-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try research, systems, design…" /></div>
      <p role="status">{results.length} matching {results.length === 1 ? "entry" : "entries"}</p>
      <div className={styles.list}>
        {results.map(item => <article key={item.href}><h3>{item.title}</h3><p>{item.summary}</p><Link className="text-link" href={item.href}>View evidence ↗</Link></article>)}
      </div>
      {!results.length && <p>No matching published entry. Try a shorter keyword.</p>}
    </div>
  );
}

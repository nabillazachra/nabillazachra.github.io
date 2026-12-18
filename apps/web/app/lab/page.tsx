import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import tokens from "./nucleus-tokens.module.css";
import { MagneticLink } from "@/components/craft-motion";
import { ComponentLab, PortfolioSearch, SkillMap } from "@/components/portfolio-lab";
import { getHomeContent } from "@/lib/content/get-content";
import styles from "./lab.module.css";

export const metadata: Metadata = {
  title: "The Lab",
  description: "Interactive interface experiments, systems thinking, and portfolio notes.",
};

export default async function LabPage() {
  const { projects, experiences, playground, settings } = await getHomeContent();
  const evidence = projects.map(item => ({ title: item.title, summary: item.shortSummary, href: `/work/${item.slug}`, keywords: [item.role, item.domain, ...item.discipline].join(" ") }));
  return (
    <main id="main-content" className={`${tokens.scope} ${styles.page}`}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}><p className={styles.eyebrow}><span /> NZ / Interface engineering</p><h1>The Lab<span>.</span></h1><p>Explore how design decisions become working interfaces. A portfolio workspace grounded in Nucleus Design foundations.</p><div className={styles.heroActions}><MagneticLink className={styles.primaryLink} href="#components">Start experimenting ↓</MagneticLink><Link className={styles.secondaryLink} href="/work/nucleus-design">Nucleus case study ↗</Link></div></div><aside className={styles.heroVisual} aria-label="Nucleus design system"><div className={styles.visualTop}><span>FOUNDATIONS / 01</span><span>DESIGN × ENGINEERING</span></div><div className={styles.visualMark}><Image src="/images/nucleus/lab-mark.svg" width={85} height={88} alt="Nucleus Design mark" /><strong>Nucleus Design</strong><span>Primitive → Semantic → Component</span></div><div className={styles.swatches} aria-hidden="true"><i style={{background:"#EF4824"}}/><i style={{background:"#B83B24"}}/><i style={{background:"#474D66"}}/><i style={{background:"#F2F4F5"}}/></div><div className={styles.visualTop}><span>LIVE TOKEN WORKSPACE</span><a href="https://nabillazachra.github.io/nucleus-design/" target="_blank" rel="noopener noreferrer">Open library ↗</a></div></aside>
        <nav aria-label="Lab sections" className={styles.index}>
          <a href="#components">01 / Components</a>
          <a href="#skills">02 / Systems map</a>
          <a href="#archive">03 / Archive</a>
          <a href="#recruiter">04 / Recruiter brief</a>
          <a href="#evidence">05 / Portfolio search</a>
          <a href="#colophon">06 / Colophon</a>
        </nav>
      </header>
      <section className={styles.section} id="components">
        <p className="mono-label">01 / Interface experiment</p>
        <h2>Make a component yours.</h2>
        <p>Change the foundations once and see their effect across a family of components. The preview uses scoped Nucleus tokens, adapted for this portfolio.</p>
        <ComponentLab />
        <Link className="text-link" href="/work/nucleus-design">Explore the Nucleus case study ↗</Link>
      </section>
      <section className={styles.section} id="skills">
        <p className="mono-label">02 / Connected disciplines</p>
        <h2>How the work connects.</h2>
        <SkillMap />
      </section>
      <section className={styles.section} id="archive">
        <p className="mono-label">03 / Design archive</p>
        <h2>Studies & explorations.</h2>
        <div className={styles.list}>
          {playground.map((item) => (
            <article key={item.slug}>
              <p className="mono-label">{item.medium} / {item.year}</p>
              <h3>{item.title}</h3><p>{item.summary}</p>
              {item.note && <p>{item.note}</p>}
              {item.externalLink && /^https?:\/\//i.test(item.externalLink.url) && <a className="text-link" href={item.externalLink.url} target="_blank" rel="noopener noreferrer">{item.externalLink.label} ↗</a>}
            </article>
          ))}
          {!playground.length && <p>Browse the selected work for published studies.</p>}
        </div>
        <Link className="text-link" href="/#work">Selected work ↗</Link>
      </section>
      <section className={styles.section} id="recruiter">
        <p className="mono-label">04 / Recruiter brief</p>
        <h2>Experience at a glance.</h2>
        <p>Technical consultant × product designer. Business requirements, system analysis, user experience and technical feasibility.</p>
        <div className={styles.list}>
          {experiences.map((item) => <article key={`${item.organisation}-${item.period}-${item.role}`}><p className="mono-label">{item.period}</p><h3>{item.role}</h3><p>{item.organisation}</p>{item.summary && <p>{item.summary}</p>}</article>)}
        </div>
        <h3>Selected evidence</h3>
        <ul className={styles.links}>{projects.filter(item => item.featured).map(item => <li key={item.slug}><Link href={`/work/${item.slug}`}>{item.title} ↗</Link></li>)}</ul>
        {settings.email && <a className="text-link" href={`mailto:${settings.email}`}>Contact by email ↗</a>}
      </section>
      <section className={styles.section} id="evidence">
        <p className="mono-label">05 / Find the evidence</p>
        <h2>Explore the portfolio.</h2>
        <p>Search published case descriptions and disciplines. This is a local keyword search, not a generative AI assistant.</p>
        <PortfolioSearch entries={evidence} />
      </section>
      <section className={styles.section} id="colophon">
        <p className="mono-label">06 / About this website</p>
        <h2>Built with intent.</h2>
        <div className={styles.list}>
          <article><h3>Design</h3><p>The main portfolio retains its editorial identity. The Lab uses scoped Nucleus semantic colors, type, radius, spacing, elevation and responsive layout foundations.</p></article>
          <article><h3>Engineering</h3><p>Next.js, React, TypeScript, plain CSS and a separate Sanity content studio.</p></article>
          <article><h3>Release notes</h3><p>The Lab now uses a Nucleus-based token workspace, with multiple live specimens, light and dark previews, and generated CSS. Motion is shared across selection, confirmation, search and screen inspection, with reduced-motion support. Published case studies remain separate.</p></article>
        </div>
        <Link className="text-link" href="/">Return to portfolio ←</Link>
      </section>
    </main>
  );
}

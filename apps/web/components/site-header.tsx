import Link from "next/link";

import { BrandMark } from "./brand-mark";
import { CommandPalette } from "./command-palette";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand-home" href="/" aria-label="Nabilla Zachra, home">
        <BrandMark className="brand-home-mark" decorative />
        <span className="brand-home-copy">
          <strong>Nabilla Zachra</strong>
        </span>
      </Link>
      <p className="header-role">Technical Consultant × Product Designer</p>
      <nav aria-label="Primary navigation">
        <Link href="/#work">Work</Link>
        <Link href="/#about">About</Link>
        <Link href="/#contact">Contact</Link>
        <Link href="/lab">Lab</Link>
        <CommandPalette />
      </nav>
    </header>
  );
}

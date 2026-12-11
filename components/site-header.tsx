"use client";

import { BookOpen, Bookmark, CircleHelp, Compass, Library, Menu, Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const discovery = [
  { href: "/research", label: "Repository", icon: Library },
  { href: "/explorer", label: "Topic Explorer", icon: Compass },
];
const workspace = [
  { href: "/dashboard", label: "My workspace", icon: Bookmark },
  { href: "/submit", label: "Submit research", icon: Plus },
];

function sectionTitle(path: string) {
  if (path.startsWith("/research/")) return "Research record";
  if (path.startsWith("/admin")) return "Review dashboard";
  if (path.startsWith("/about")) return "About the archive";
  return [...discovery, ...workspace].find((item) => path.startsWith(item.href))?.label ?? (path === "/" ? "Repository" : "Account");
}

export function SiteHeader({ name, institution, signedIn }: { name: string; institution: string; signedIn: boolean }) {
  const path = usePathname();
  const showRuetCrest = /^(ruet|rajshahi university of engineering (?:&|and) technology(?:\s*\(ruet\))?)$/i.test(institution);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLElement>(null);
  const open = menuPath === path;
  const close = () => setMenuPath(null);

  function toggleMenu() {
    if (open) {
      close();
      return;
    }
    setMenuPath(path);
    requestAnimationFrame(() => rail.current?.querySelector<HTMLElement>(".rail-link")?.focus());
  }

  function navItem({ href, label, icon: Icon }: (typeof discovery)[number]) {
    const current = path === href || path.startsWith(href + "/") || (href === "/research" && path === "/");
    return (
      <Link key={href} href={href} aria-current={current ? "page" : undefined} onClick={close} className="rail-link">
        <Icon size={16} aria-hidden="true" /> {label}
      </Link>
    );
  }

  return (
    <>
      <header className="workspace-header">
        <div className="workspace-context">
          <button ref={menuButton} type="button" className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-controls="workspace-navigation" aria-expanded={open} onClick={toggleMenu}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="/" className="mobile-brand" onClick={close}>{name}</Link>
          <span className="workspace-location">{sectionTitle(path)}</span>
        </div>
        <div className="workspace-actions">
          <Link className="workspace-account" href={signedIn ? "/dashboard" : "/login"} onClick={close}>{signedIn ? "Account" : "Sign in"}</Link>
          <Link className="button button-primary header-submit" href="/submit" onClick={close}><Plus size={15} aria-hidden="true" /> <span>Submit research</span></Link>
        </div>
      </header>
      <aside className={`workspace-rail${open ? " workspace-rail-open" : ""}`} id="workspace-navigation" ref={rail} onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          close();
          menuButton.current?.focus();
        }
      }}>
        <Link href="/" className="rail-brand" onClick={close}>
          <span className="brand-mark"><BookOpen size={17} strokeWidth={1.8} aria-hidden="true" /></span>
          <span>{name}</span>
        </Link>
        <nav aria-label="Main navigation" className="rail-nav">
          <div className="rail-group">
            <p>Discover</p>
            {discovery.map(navItem)}
          </div>
          <div className="rail-group">
            <p>Workspace</p>
            {workspace.map(navItem)}
          </div>
          <div className="rail-footer">
            {navItem({ href: "/about", label: "About the archive", icon: CircleHelp })}
            {showRuetCrest ? (
              <a className="rail-institution" href="https://www.ruet.ac.bd/" target="_blank" rel="noopener noreferrer">
                <span className="rail-institution-crest">
                  <Image src="/ruet-website-wordmark.png" alt="" width={445} height={80} unoptimized />
                </span>
                <span>{institution}</span>
              </a>
            ) : <span className="rail-institution">{institution}</span>}
          </div>
        </nav>
      </aside>
    </>
  );
}

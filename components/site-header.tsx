"use client";

import { ArrowUpRight, BookOpen, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { path: "/research", label: "Repository" },
  { path: "/explorer", label: "Topic Explorer" },
  { path: "/about", label: "About" },
];

export function SiteHeader({ name, signedIn }: { name: string; signedIn: boolean }) {
  const path = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === path;

  return (
    <header className="site-header">
      <div className="shell site-header-inner">
        <Link href="/" className="brand" onClick={() => setMenuPath(null)}>
          <span className="brand-icon"><BookOpen size={20} strokeWidth={1.8} /></span>
          {name}
        </Link>
        <button type="button" className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-controls="site-navigation" aria-expanded={open} onClick={() => setMenuPath(open ? null : path)}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
        <div className={`header-links${open ? " open" : ""}`} id="site-navigation">
          <nav aria-label="Main navigation" className="site-nav">
            {navigation.map((item) => (
              <Link key={item.path} href={item.path} aria-current={path === item.path || path.startsWith(item.path + "/") ? "page" : undefined} onClick={() => setMenuPath(null)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link className="sign-in-link" href={signedIn ? "/dashboard" : "/login"} onClick={() => setMenuPath(null)}>
              {signedIn ? "Dashboard" : "Sign in"}
            </Link>
            <Link className="button button-primary button-small" href="/submit" onClick={() => setMenuPath(null)}>Submit research <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </div>
    </header>
  );
}

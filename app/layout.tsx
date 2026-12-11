import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import { SiteHeader } from "@/components/site-header";
import { hasSupabase, siteName, universityName } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${siteName} · University Research Repository`, template: `%s · ${siteName}` },
  description: "Discover previous research, explore thesis ideas, and share work with your academic community.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let signedIn = false;
  if (hasSupabase) {
    const client = await createClient();
    const { data } = await client.auth.getClaims();
    signedIn = Boolean(data?.claims.sub);
  }

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader name={siteName} signedIn={signedIn} />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div>
              <Link href="/" className="brand"><span className="brand-icon"><BookOpen size={20} strokeWidth={1.8} /></span>{siteName}</Link>
              <p>{universityName || "University research and thesis repository"}</p>
            </div>
            <nav aria-label="Footer navigation">
              <Link href="/research">Repository</Link>
              <Link href="/explorer">Topic Explorer</Link>
              <Link href="/about#guidelines">Submission guidelines</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

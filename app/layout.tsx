import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import { SiteHeader } from "@/components/site-header";
import { hasSupabase, siteName, universityName } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";
import "./reading.css";

export const metadata: Metadata = {
  title: { default: `${siteName} · Research Repository`, template: `%s · ${siteName}` },
  description: "Search research records, explore related thesis topics, and manage your submissions.",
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
        <div className="workspace-frame">
          <SiteHeader name={siteName} institution={universityName} signedIn={signedIn} />
          <main id="main" tabIndex={-1}>{children}</main>
        </div>
      </body>
    </html>
  );
}

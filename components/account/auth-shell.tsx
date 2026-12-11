import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { siteName } from "@/lib/config";

export function AuthShell({ title, introduction, children, footer }: {
  title: string;
  introduction: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="shell auth-shell">
      <Link href="/" className="account-back"><ArrowLeft size={16} aria-hidden="true" /> Repository home</Link>
      <section className="panel auth-panel">
        <span className="account-emblem"><BookOpen size={23} aria-hidden="true" /></span>
        <span className="eyebrow">{siteName} account</span>
        <h1>{title}</h1>
        <p className="account-intro">{introduction}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </section>
    </div>
  );
}

import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { accountDestination } from "@/lib/account";

export const metadata = { title: "Sign in" };

const notices = {
  "signed-out": "You’ve been signed out.",
  "invalid-link": "This link has expired or was already used. Try signing in or requesting a new reset link.",
} as const;

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ next?: string; notice?: string }>;
}) {
  const { next, notice } = await searchParams;
  const message = notice === "signed-out" || notice === "invalid-link" ? notices[notice] : undefined;
  return (
    <AuthShell
      title="Welcome back"
      introduction="Sign in to manage your submissions and saved research."
      footer={<>New to the repository? <Link href={next ? `/register?next=${encodeURIComponent(accountDestination(next))}` : "/register"}>Create an account</Link></>}
    >
      {message && <p className={notice === "signed-out" ? "account-alert account-success" : "account-alert"} role="status">{message}</p>}
      <AuthForm mode="login" next={accountDestination(next)} />
      <Link className="auth-recovery" href="/forgot-password">Forgot your password?</Link>
    </AuthShell>
  );
}

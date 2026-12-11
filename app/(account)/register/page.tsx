import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { accountDestination } from "@/lib/account";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      title="Create your account"
      introduction="Save research and submit your work to the repository."
      footer={<>Have an account? <Link href={next ? `/login?next=${encodeURIComponent(accountDestination(next))}` : "/login"}>Sign in</Link></>}
    >
      <AuthForm mode="register" next={accountDestination(next)} />
    </AuthShell>
  );
}

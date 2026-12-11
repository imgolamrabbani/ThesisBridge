import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { requireAccount } from "@/lib/account-server";

export const metadata = { title: "Set a new password" };

export default async function ResetPasswordPage() {
  await requireAccount("/reset-password");
  return (
    <AuthShell
      title="Set a new password"
      introduction="Choose a new password for your repository account."
      footer={<Link href="/dashboard">Return to your workspace</Link>}
    >
      <AuthForm mode="reset" />
    </AuthShell>
  );
}

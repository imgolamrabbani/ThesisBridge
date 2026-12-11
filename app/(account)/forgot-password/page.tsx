import Link from "next/link";
import { AuthForm } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      introduction="Enter the email address for your account to request a reset link."
      footer={<Link href="/login">Return to sign in</Link>}
    >
      <AuthForm mode="forgot" />
    </AuthShell>
  );
}

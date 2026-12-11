"use client";

import { useActionState, useState } from "react";
import { ArrowRight } from "lucide-react";
import { changePassword, register, sendRecovery, signIn } from "@/app/(account)/auth/actions";

const forms = {
  login: { submit: "Sign in", progress: "Signing in…", action: signIn },
  register: { submit: "Create account", progress: "Creating account…", action: register },
  forgot: { submit: "Email reset link", progress: "Sending…", action: sendRecovery },
  reset: { submit: "Save new password", progress: "Saving…", action: changePassword },
} as const;

export function AuthForm({ mode, next }: { mode: keyof typeof forms; next?: string }) {
  const [state, action, pending] = useActionState(forms[mode].action, {});
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const creatingPassword = mode === "register" || mode === "reset";

  return (
    <form action={action} className="account-form">
      {next && <input type="hidden" name="next" value={next} />}
      {mode === "register" && (
        <label className="account-field">Full name
          <input name="displayName" autoComplete="name" minLength={2} maxLength={120} value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
        </label>
      )}
      {mode !== "reset" && (
        <label className="account-field">Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
      )}
      {mode !== "forgot" && (
        <label className="account-field">{mode === "reset" ? "New password" : "Password"}
          <input
            name="password"
            type="password"
            minLength={creatingPassword ? 8 : undefined}
            maxLength={creatingPassword ? 72 : undefined}
            autoComplete={creatingPassword ? "new-password" : "current-password"}
            required
          />
          {creatingPassword && <span className="account-help">Use at least 8 characters.</span>}
        </label>
      )}
      {creatingPassword && (
        <label className="account-field">Confirm password
          <input name="confirmation" type="password" minLength={8} maxLength={72} autoComplete="new-password" required />
        </label>
      )}
      {state.error && <p role="alert" className="account-alert">{state.error}</p>}
      {state.message && <p role="status" className="account-alert account-success">{state.message}</p>}
      <button className="button button-primary account-submit" type="submit" disabled={pending}>
        {pending ? forms[mode].progress : forms[mode].submit} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}

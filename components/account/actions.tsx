"use client";

import { useActionState, useState, type ReactNode } from "react";
import { type Taxonomy } from "@/lib/research";
import { updateProfile } from "@/app/(account)/dashboard/actions";

type ActionState = { error?: string; message?: string };

export function SmallAction({ action, children, confirmation, className = "account-text-button" }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  confirmation?: string;
  className?: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} onSubmit={confirmation ? (event) => {
      if (!window.confirm(confirmation)) event.preventDefault();
    } : undefined}>
      <button type="submit" className={className} disabled={pending}>{children}</button>
      {state.error && <p className="account-action-error" role="alert">{state.error}</p>}
      {state.message && <p className="account-help" role="status">{state.message}</p>}
    </form>
  );
}

export function ProfileForm({ displayName, departmentId, departments, email }: {
  displayName: string;
  departmentId: string | null;
  departments: Taxonomy[];
  email: string;
}) {
  const [name, setName] = useState(displayName);
  const [department, setDepartment] = useState(departmentId ?? "");
  const [state, action, pending] = useActionState(updateProfile, {});

  return (
    <form action={action} className="account-form">
      <label className="account-field">Full name
        <input name="displayName" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required />
      </label>
      <label className="account-field">Email address
        <input value={email} type="email" readOnly />
      </label>
      <label className="account-field">Department
        <select name="department" value={department} onChange={(event) => setDepartment(event.target.value)}>
          <option value="">Select a department</option>
          {departments.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
        </select>
      </label>
      {state.error && <p className="account-alert" role="alert">{state.error}</p>}
      {state.message && <p className="account-alert account-success" role="status">{state.message}</p>}
      <button type="submit" className="button button-secondary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

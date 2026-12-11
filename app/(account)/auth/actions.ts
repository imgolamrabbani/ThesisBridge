"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { accountDestination } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

type AuthState = { error?: string; message?: string };

const minPasswordLength = 8;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function input(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

function authOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelHost = process.env.VERCEL_ENV === "preview"
    ? process.env.VERCEL_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return new URL(configured || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")).origin;
}

function emailCallback(next: string) {
  const url = new URL("/auth/callback", authOrigin());
  url.searchParams.set("next", next);
  return url.toString();
}

export async function signIn(_state: AuthState, form: FormData): Promise<AuthState> {
  const email = input(form, "email").trim();
  const password = input(form, "password");
  if (!emailPattern.test(email) || !password) return { error: "Enter a valid email address and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") return { error: "Confirm your email address before signing in." };
    if (error.status === 429) return { error: "Too many attempts. Wait a moment and try again." };
    if (error.code === "invalid_credentials") return { error: "The email address or password is incorrect." };
    return { error: "Sign-in is temporarily unavailable. Try again in a moment." };
  }

  revalidatePath("/", "layout");
  redirect(accountDestination(input(form, "next")));
}

export async function register(_state: AuthState, form: FormData): Promise<AuthState> {
  const displayName = input(form, "displayName").trim();
  const email = input(form, "email").trim();
  const password = input(form, "password");
  const confirmation = input(form, "confirmation");
  const next = accountDestination(input(form, "next"));

  if (displayName.length < 2 || displayName.length > 120) return { error: "Enter a name between 2 and 120 characters." };
  if (!emailPattern.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (password.length < minPasswordLength || password.length > 72) return { error: "Enter a password between 8 and 72 characters." };
  if (password !== confirmation) return { error: "The passwords must match." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName }, emailRedirectTo: emailCallback(next) },
  });

  if (error?.status === 429) return { error: "Too many attempts. Wait a moment and try again." };
  if (error?.code === "weak_password") return { error: "Choose a stronger password." };
  if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
    return { error: "Registration is temporarily unavailable. Try again or contact the repository administrator." };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect(next);
  }

  return { message: "If registration is available for this address, you’ll receive a confirmation link by email." };
}

export async function sendRecovery(_state: AuthState, form: FormData): Promise<AuthState> {
  const email = input(form, "email").trim();
  if (!emailPattern.test(email) || email.length > 254) return { error: "Enter a valid email address." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: emailCallback("/reset-password") });

  if (error?.status === 429) return { error: "Too many attempts. Wait a moment and try again." };
  if (error && error.code !== "user_not_found") {
    return { error: "Password recovery is temporarily unavailable. Try again or contact the repository administrator." };
  }
  return { message: "If an account exists for this address, you’ll receive a link to reset the password." };
}

export async function changePassword(_state: AuthState, form: FormData): Promise<AuthState> {
  const password = input(form, "password");
  if (password.length < minPasswordLength || password.length > 72) return { error: "Enter a password between 8 and 72 characters." };
  if (password !== input(form, "confirmation")) return { error: "The passwords must match." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Your session has expired. Request a new password reset link." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: "Choose a password different from your current one." };
    if (error.code === "weak_password") return { error: "Choose a stronger password." };
    return { error: "Your password could not be changed. Request a new reset link or try again." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard?notice=password");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error && error.code !== "session_not_found") redirect("/dashboard?notice=signout-error");
  revalidatePath("/", "layout");
  redirect("/login?notice=signed-out");
}

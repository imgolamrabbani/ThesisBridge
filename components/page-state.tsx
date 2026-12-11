import Link from "next/link";
import { BookOpen, CircleAlert } from "lucide-react";

export function PageState({ title, message, problem = false, action }: { title: string; message: string; problem?: boolean; action?: { href: string; label: string } }) {
  const Icon = problem ? CircleAlert : BookOpen;
  return (
    <div className="page-state" role={problem ? "status" : undefined}>
      <Icon size={25} strokeWidth={1.65} />
      <h2>{title}</h2>
      <p>{message}</p>
      {action && <Link className="button button-secondary" href={action.href}>{action.label}</Link>}
    </div>
  );
}

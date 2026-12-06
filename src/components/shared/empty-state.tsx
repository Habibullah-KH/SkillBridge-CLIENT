import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3 shadow-xs">
      <span className="size-12 rounded-full bg-primary-container text-primary flex items-center justify-center">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="font-headline text-xl font-semibold text-on-surface">{title}</h3>
      <p className="font-body text-sm text-on-surface-variant max-w-md text-pretty">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button type="button" onClick={onAction} className="mt-2 px-5 h-10 font-semibold">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="size-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <GraduationCap className="size-4.5" aria-hidden="true" />
          </span>
          <span className="font-headline text-base font-bold text-on-surface">
            SkillBridge
          </span>
          <span className="font-body text-sm text-on-surface-variant">
            · Connect with Expert Tutors, Learn Anything
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/tutors"
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Browse Tutors
          </Link>
          <Link
            href="/register?role=TUTOR"
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Become a Tutor
          </Link>
          <Link
            href="/dashboard"
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Student Portal
          </Link>
          <Link
            href="/tutor/dashboard"
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Tutor Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}

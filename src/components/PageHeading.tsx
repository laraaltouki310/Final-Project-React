import type { ReactNode } from "react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>{eyebrow && <p className="mb-1.5 text-[11px] font-semibold tracking-widest text-forest/65 dark:text-[#ffd60a]/70">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight sm:text-[30px]">{title}</h1>
        {description && <p className="mt-2 text-sm text-ink-muted dark:text-white/55">{description}</p>}
      </div>{action}
    </div>
  );
}

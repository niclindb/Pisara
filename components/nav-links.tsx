"use client";

// The main links, with the current page marked for sight (ink underline) and
// for screen readers (aria-current).

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ links, stacked = false }: { links: { href: string; label: string }[]; stacked?: boolean }) {
  const path = usePathname();
  const here = (href: string) => path === href || path.startsWith(`${href}/`);
  if (stacked) {
    return (
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={here(l.href) ? "page" : undefined}
              className="flex items-center gap-3 border-b border-hairline py-3 font-semibold aria-[current=page]:text-accent"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={here(l.href) ? "page" : undefined}
          className="py-2 font-semibold text-text-muted underline-offset-[10px] decoration-2 hover:text-text aria-[current=page]:text-text aria-[current=page]:underline"
        >
          {l.label}
        </Link>
      ))}
    </>
  );
}

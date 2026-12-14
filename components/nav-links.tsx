"use client";

// The main links, with the current page marked for sight (ink underline) and
// for screen readers (aria-current), and the phone menu they fold into.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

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
              className="flex min-h-12 items-center border-b border-hairline py-3 font-semibold underline-offset-[6px] decoration-2 aria-[current=page]:underline"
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
          className="inline-flex min-h-11 items-center font-semibold text-text-muted underline-offset-[10px] decoration-2 hover:text-text aria-[current=page]:text-text aria-[current=page]:underline"
        >
          {l.label}
        </Link>
      ))}
    </>
  );
}

/**
 * The phone menu. A <details>, so it opens without JavaScript and tells screen
 * readers whether it's open; with JavaScript it also closes on Escape, on a tap
 * outside it, and after following a link.
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();

  // A new page: fold the menu away.
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path]);

  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const close = (refocus: boolean) => {
      if (!menu.open) return;
      menu.open = false;
      if (refocus) menu.querySelector("summary")?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.open) {
        e.preventDefault();
        close(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!menu.contains(e.target as Node)) close(false);
    };
    // A link to the page already showing doesn't change the path, so close on any link tap too.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("a")) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    menu.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      menu.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details ref={ref} className="group ml-auto md:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-text px-5 font-semibold [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>
      <div className="absolute inset-x-0 z-20 mt-3 border-b border-hairline bg-page px-4 pb-4 shadow-[0_12px_24px_-16px_rgb(22_25_28/0.35)]">
        {children}
      </div>
    </details>
  );
}

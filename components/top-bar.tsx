import type { CurrentUser } from "@/lib/server/auth";
import { NavLinks } from "./nav-links";
import { LinkButton, Wordmark } from "./ui";

/** The learner's links, the same on every learner page and on Explore when signed in. */
export function learnerLinks(user: CurrentUser) {
  const links = [
    { href: "/home", label: "Today" },
    { href: "/topics", label: "My topics" },
    { href: "/explore", label: "Explore" },
    { href: "/progress", label: "Progress" },
    { href: "/history", label: "History" },
    { href: "/settings", label: "Settings" },
  ];
  if (user.role === "author") links.push({ href: "/author", label: "Author" });
  return links;
}

/**
 * The top bar on signed-in pages. One set of links, no duplicates elsewhere on
 * the page. On a phone the links fold into a Menu that works without JavaScript.
 */
export function TopBar({ user, links }: { user: CurrentUser | null; links: { href: string; label: string }[] }) {
  const signOut = user ? (
    <form action="/auth/sign-out" method="post">
      <button className="min-h-11 text-text-muted underline-offset-4 hover:text-text hover:underline">Sign out</button>
    </form>
  ) : (
    <LinkButton href="/sign-in" variant="secondary">
      Sign in
    </LinkButton>
  );
  return (
    <header className="relative border-b border-hairline bg-page">
      <div className="mx-auto flex max-w-5xl items-center gap-x-6 px-4 py-3 sm:px-6">
        <Wordmark href={user ? "/home" : "/"} />
        <nav aria-label="Main" className="hidden flex-1 flex-wrap items-center gap-x-5 gap-y-1 md:flex">
          <NavLinks links={links} />
        </nav>
        <div className="hidden md:block">{signOut}</div>
        <details className="group ml-auto md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-text px-5 font-semibold [&::-webkit-details-marker]:hidden">
            Menu
          </summary>
          <div className="absolute inset-x-0 z-20 mt-3 border-b border-hairline bg-page px-4 pb-4 shadow-[0_12px_24px_-16px_rgb(22_25_28/0.35)]">
            <nav aria-label="Main">
              <NavLinks links={links} stacked />
            </nav>
            <div className="pt-2">{signOut}</div>
          </div>
        </details>
      </div>
    </header>
  );
}

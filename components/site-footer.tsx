import Link from "next/link";

const link = "inline-flex min-h-11 items-center underline-offset-4 hover:text-accent hover:underline";

/** The footer on every page; the root layout renders it once. */
export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-4 text-[15px] sm:px-6">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link href="/explore" className={link}>
            Topics
          </Link>
          <Link href="/how-it-works" className={link}>
            How it works
          </Link>
          <Link href="/privacy" className={link}>
            Privacy
          </Link>
          <Link href="/terms" className={link}>
            Terms
          </Link>
        </nav>
        <p className="flex min-h-11 items-center text-text-muted">
          © {new Date().getFullYear()}&nbsp;
          <a href="https://niclindb.github.io" className="underline-offset-4 hover:text-accent hover:underline">
            Lindberg Dev
          </a>
        </p>
      </div>
    </footer>
  );
}

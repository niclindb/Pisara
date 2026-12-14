import { PublicShell } from "@/components/public-shell";

// Privacy and Terms read like a lesson: a light title, then text about 65 characters wide.
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PublicShell>
      <article className="mx-auto max-w-[65ch] pt-4 pb-12 sm:pt-8">{children}</article>
    </PublicShell>
  );
}

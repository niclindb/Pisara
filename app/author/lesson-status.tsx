// A lesson's status for authors, drawn like a stop on the line and always
// said in words: published is a solid ink dot, a draft a hollow ink dot, an
// unpublished lesson a muted gray ring. Replaces the old colored badge.

import type { LessonStatus } from "@/lib/jobs/author";

export const STATUS_TEXT: Record<LessonStatus, string> = { draft: "Draft", published: "Published", unpublished: "Unpublished" };

/** The dot alone, positioned by the caller. Always aria-hidden: the words carry the status. */
export function StatusDot({ status, className = "" }: { status: LessonStatus; className?: string }) {
  const look =
    status === "published"
      ? "bg-text"
      : status === "draft"
        ? "border-[3px] border-text bg-page"
        : "border-[3px] border-border bg-page";
  return <span aria-hidden className={`block size-[13px] shrink-0 rounded-full ${look} ${className}`} />;
}

/** A dot and the status word, inline. */
export function StatusText({ status }: { status: LessonStatus }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[15px] font-semibold ${status === "unpublished" ? "text-text-muted" : ""}`}>
      <StatusDot status={status} />
      {STATUS_TEXT[status]}
    </span>
  );
}

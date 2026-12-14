// A category's topics as a list, with each sub-topic hanging off the topic it
// builds on. Used by Topics and onboarding so the two read the same.

import type { ReactNode } from "react";

interface TreeTopic {
  id: string;
  name: string;
  parentId: string | null;
}

interface Node<T> {
  topic: T;
  children: Node<T>[];
}

/** Nests a tree-ordered topic list. Topics whose parent isn't in the list sit at the top. */
export function nestTopics<T extends TreeTopic>(topics: T[]): Node<T>[] {
  const nodes = new Map(topics.map((t) => [t.id, { topic: t, children: [] as Node<T>[] }]));
  const roots: Node<T>[] = [];
  for (const t of topics) {
    const node = nodes.get(t.id)!;
    const parent = t.parentId ? nodes.get(t.parentId) : undefined;
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}

/** The heading over one category's topics. */
export function CategoryHeading({ id, level = 2, children }: { id: string; level?: 2 | 3; children: ReactNode }) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className="mb-1 text-[15px] font-semibold text-text-muted">
      {children}
    </Tag>
  );
}

/**
 * What a topic with no lessons of its own says instead of a length, here and
 * on its topic page: its sub-topics are where the lessons are.
 */
export const PARTS_NOTE = "Learn it through its parts";

/**
 * Sub-topics hang off their parent on a thin line with a hollow stop each,
 * like the path line, and a parent's group closes with extra space so the
 * next topic reads as its sibling. `renderTopic` gets the parent for a
 * sub-topic, to say "Builds on …" under its title.
 */
export function TopicTreeList<T extends TreeTopic>({
  topics,
  renderTopic,
}: {
  topics: T[];
  renderTopic: (topic: T, parent: T | null) => ReactNode;
}) {
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {nestTopics(topics).map((n) => (
        <li key={n.topic.id} className={n.children.length ? "pt-5 pb-9" : "py-5"}>
          {renderTopic(n.topic, null)}
          <SubTopics node={n} renderTopic={renderTopic} />
        </li>
      ))}
    </ul>
  );
}

function SubTopics<T extends TreeTopic>({ node, renderTopic }: { node: Node<T>; renderTopic: (topic: T, parent: T | null) => ReactNode }) {
  if (!node.children.length) return null;
  return (
    <ul aria-label={`Builds on ${node.topic.name}`} className="mt-2 ml-[5px]">
      {node.children.map((c, i) => {
        const last = i === node.children.length - 1;
        return (
          <li key={c.topic.id} className="relative pt-5 pl-7">
            {/* The connector: down to this stop, and on to the next one unless this is the last. */}
            <span aria-hidden className={`absolute top-0 left-0 w-px -translate-x-1/2 bg-border ${last ? "h-[36px]" : "bottom-0"}`} />
            <span
              aria-hidden
              className="absolute top-[36px] left-0 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-border bg-page"
            />
            {renderTopic(c.topic, node.topic)}
            <SubTopics node={c} renderTopic={renderTopic} />
          </li>
        );
      })}
    </ul>
  );
}

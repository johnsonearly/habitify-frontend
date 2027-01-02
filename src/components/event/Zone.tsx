import type { ReactNode } from "react";

interface Props {
  id?: string;
  title: string;
  /** The page's own title, or one of its parts. */
  level?: 1 | 2;
  className: string;
  /** The colour above, which reaches into this one. */
  edge?: string;
  children: ReactNode;
}

/** A band of colour across the page. */
export default function Zone({ id, title, level = 2, className, edge, children }: Props) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <section id={id} className={`scroll-mt-18 ${className}`}>
      {edge && <div aria-hidden="true" className="game-edge" style={{ "--edge": edge } as React.CSSProperties} />}
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-9 sm:pb-20 sm:pt-12">
        <Heading className="mb-7 font-game text-4xl uppercase leading-none sm:text-5xl">{title}</Heading>
        {children}
      </div>
    </section>
  );
}

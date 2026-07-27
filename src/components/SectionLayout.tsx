import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { prevNext } from "../data/nav";
import { PAPER } from "../data/paper";
import "./SectionLayout.css";

type Props = {
  kicker: string;
  title: string;
  lead: string;
  children: ReactNode;
};

export function SectionLayout({ kicker, title, lead, children }: Props) {
  const { pathname } = useLocation();
  const { prev, next } = prevNext(pathname);

  return (
    <article className="section-page">
      <header className="section-header">
        <p className="section-kicker">{kicker}</p>
        <h1 className="section-title">{title}</h1>
        <p className="section-lead">{lead}</p>
      </header>

      <div className="section-body">{children}</div>

      <nav className="section-pager" aria-label="Section navigation">
        {prev ? (
          <Link to={prev.path} className="pager-link pager-prev">
            <span className="pager-dir">Previous</span>
            <span className="pager-label">{prev.label}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={next.path} className="pager-link pager-next">
            <span className="pager-dir">Next</span>
            <span className="pager-label">{next.label}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <footer className="site-footer">
        <p>
          Based on {PAPER.title} ({PAPER.venue}).{" "}
          <a href={PAPER.usenix} target="_blank" rel="noreferrer">
            USENIX open access
          </a>
          . Demos are simplified models of the paper — not a live Open vSwitch.
        </p>
      </footer>
    </article>
  );
}

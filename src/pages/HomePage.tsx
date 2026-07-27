import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SectionLayout } from "../components/SectionLayout";
import { PAPER } from "../data/paper";
import "./Home.css";

const CONSTRAINTS = [
  {
    title: "Resource sharing",
    body: "Unlike appliances sized for worst-case line rate, a vSwitch must conserve CPU for VMs. Optimize the common case with caching; still handle port scans gracefully.",
  },
  {
    title: "Edge placement",
    body: "Thousands of tunnel peers, constant VM churn. Forwarding state updates often — classifiers need O(1) updates, not expensive rebuilds.",
  },
  {
    title: "OpenFlow + open source",
    body: "Programmable pipelines (not fixed feature ASICs), multi-platform, modular. Long SDN pipelines force flow caching so OVS stays competitive on CPU.",
  },
];

export function HomePage() {
  return (
    <SectionLayout
      kicker={`${PAPER.venue} · Operational Systems Track`}
      title="The Design and Implementation of Open vSwitch"
      lead="An interactive walkthrough of how OVS forwards packets: kernel datapath, userspace OpenFlow, megaflow caching, and the classifier tricks that keep hypervisors fast."
    >
      <section className="hero-brand panel panel-grid">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="hero-product">Open vSwitch</p>
          <p className="hero-sub">
            Multi-layer virtual switch for Xen, KVM, Docker, and more — designed de novo for network virtualization,
            not as a soft copy of a ToR.
          </p>
          <div className="hero-cta">
            <Link to="/architecture" className="btn btn-primary">
              Start with architecture →
            </Link>
            <a className="btn" href={PAPER.usenix} target="_blank" rel="noreferrer">
              Read the paper
            </a>
          </div>
        </motion.div>
        <motion.div
          className="hero-pulse"
          aria-hidden
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.03, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </section>

      <section className="prose">
        <h3>Why this paper matters</h3>
        <p>
          Virtualization moved the first-hop switch into the hypervisor. Network virtualization then made that switch
          the place where logical networks, tunnels, and per-port policy live — while the physical fabric just
          transports IP. OVS had to be both <em>programmable</em> (OpenFlow) and <em>frugal</em> with hypervisor CPU.
        </p>
        <p>
          This site covers the full working story from the paper: architecture (§3), tuple-space classification,
          microflow/megaflow caches (§4), caching-aware classifier optimizations (§5), invalidation (§6), and
          production + microbenchmark results (§7).
        </p>
      </section>

      <section className="constraint-grid">
        {CONSTRAINTS.map((c, i) => (
          <motion.article
            key={c.title}
            className="constraint panel"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </motion.article>
        ))}
      </section>

      <p className="note">Authors: {PAPER.authors}</p>
    </SectionLayout>
  );
}

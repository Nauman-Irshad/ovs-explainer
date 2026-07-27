import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./CacheLayersDemo.css";

type Scenario = "long" | "short";

type Event = {
  t: string;
  layer: "micro" | "mega" | "user";
  text: string;
  kind: "hit" | "miss" | "install";
};

const LONG_EVENTS: Event[] = [
  { t: "pkt 1", layer: "mega", text: "Megaflow miss → userspace classifies", kind: "miss" },
  { t: "setup", layer: "user", text: "Install megaflow + seed microflow hint", kind: "install" },
  { t: "pkt 2..N", layer: "micro", text: "Microflow hit → direct to megaflow", kind: "hit" },
  { t: "steady", layer: "mega", text: "Actions applied in kernel; ~10.6 Mpps long flows", kind: "hit" },
];

const SHORT_EVENTS: Event[] = [
  { t: "conn A", layer: "mega", text: "New short flow — megaflow miss", kind: "miss" },
  { t: "upcall", layer: "user", text: "Full OpenFlow pipeline in userspace", kind: "miss" },
  { t: "conn B", layer: "mega", text: "Another new 5-tuple — miss again", kind: "miss" },
  { t: "pain", layer: "user", text: "Microflow-only cache thrashes on port scans", kind: "miss" },
  { t: "mega", layer: "mega", text: "Megaflows wildcard unused bits → fewer upcalls", kind: "install" },
];

export function CacheLayersDemo() {
  const [scenario, setScenario] = useState<Scenario>("long");
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);

  const events = scenario === "long" ? LONG_EVENTS : SHORT_EVENTS;
  const ev = events[i];

  useEffect(() => {
    setI(0);
  }, [scenario]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % events.length), 2400);
    return () => window.clearTimeout(t);
  }, [playing, i, events.length]);

  return (
    <div className="cld panel panel-grid">
      <div className="cld-toolbar">
        <div className="cld-modes">
          <button
            type="button"
            className={`btn${scenario === "long" ? " btn-primary" : ""}`}
            onClick={() => setScenario("long")}
          >
            Long-lived flows
          </button>
          <button
            type="button"
            className={`btn${scenario === "short" ? " btn-primary" : ""}`}
            onClick={() => setScenario("short")}
          >
            Many short connections
          </button>
        </div>
        <button type="button" className="btn" onClick={() => setPlaying((p) => !p)}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>

      <div className="cld-layers">
        <div className={`cld-layer${ev.layer === "micro" ? " active" : ""}`}>
          <h4>L1 · Microflow cache</h4>
          <p>Exact-match hash: one transport connection (all OpenFlow fields). Fast path hint into megaflow.</p>
          <div className="cld-slots">
            {["5-tuple A", "5-tuple B", "5-tuple C"].map((s, idx) => (
              <span key={s} className={`cld-slot${ev.layer === "micro" && idx === 0 ? " glow" : ""}`}>
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="cld-arrow" aria-hidden>
          ↓
        </div>

        <div className={`cld-layer${ev.layer === "mega" ? " active" : ""}`}>
          <h4>L2 · Megaflow cache</h4>
          <p>
            Single classifier, no priorities, disjoint entries. Wildcards aggregate traffic beyond one connection.
          </p>
          <div className="cld-slots">
            <span className={`cld-slot mega${ev.layer === "mega" ? " glow" : ""}`}>
              ip_dst=10.1/16, tcp_dst=*
            </span>
            <span className="cld-slot mega">eth_type=ARP</span>
          </div>
        </div>

        <div className="cld-arrow" aria-hidden>
          ↓ miss
        </div>

        <div className={`cld-layer user${ev.layer === "user" ? " active" : ""}`}>
          <h4>Userspace · OpenFlow pipeline</h4>
          <p>Full multi-table classify; track consulted bits to build the megaflow match.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${scenario}-${i}`}
          className="cld-event"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
        >
          <span className={`tag tag-${ev.kind === "hit" ? "hit" : ev.kind === "miss" ? "miss" : "amber"}`}>
            {ev.t}
          </span>
          <strong>{ev.text}</strong>
        </motion.div>
      </AnimatePresence>

      <p className="note">
        §4 — Microflows alone hurt on short flows; megaflows help, but cost more hash lookups, so OVS keeps microflow
        as the first-level cache.
      </p>
    </div>
  );
}

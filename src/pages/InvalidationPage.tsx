import { useState } from "react";
import { motion } from "framer-motion";
import { SectionLayout } from "../components/SectionLayout";
import "./InvalidationPage.css";

const EVENTS = [
  { id: "of", label: "OpenFlow table change", precise: false },
  { id: "mac", label: "MAC learning move", precise: true },
  { id: "link", label: "Carrier / group liveness", precise: false },
  { id: "bfd", label: "BFD / CFM / STP state", precise: false },
];

export function InvalidationPage() {
  const [revalLoad, setRevalLoad] = useState(40);
  const cacheMax = Math.round(200000 * (1 - revalLoad / 200));

  return (
    <SectionLayout
      kicker="§6 Cache Invalidation"
      title="Keeping the cache honest"
      lead="Anything that changes forwarding — controller updates, MAC learning, BFD, reconfig — may stale megaflows. Precise invalidation is often intractable, so OVS revalidates and scales that work with threads."
    >
      <div className="inv-grid">
        <div className="panel">
          <h3 className="inv-h">What can invalidate?</h3>
          <ul className="inv-events">
            {EVENTS.map((e) => (
              <li key={e.id}>
                <span>{e.label}</span>
                <span className={`tag ${e.precise ? "tag-hit" : "tag-amber"}`}>
                  {e.precise ? "narrow" : "broad revalidate"}
                </span>
              </li>
            ))}
          </ul>
          <p className="note">
            Tags (Bloom filters) once tracked dependencies; as pipelines grew, false positives killed the win — OVS 2.0
            dropped them for full revalidation.
          </p>
        </div>

        <div className="panel inv-threads">
          <h3 className="inv-h">Threading model</h3>
          <div className="inv-thread-row">
            <motion.div className="inv-thread" animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
              Flow setup threads
            </motion.div>
            <motion.div
              className="inv-thread reval"
              animate={{ x: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2.4 }}
            >
              Revalidation threads
            </motion.div>
          </div>
          <p>
            Separating setup from revalidation (and later dedicated revalidation threads in 2.1) raised the practical
            kernel cache ceiling to ~200k entries, dynamically capped so revalidation stays under ~1 second.
          </p>
          <label className="inv-slider">
            Simulated revalidation pressure
            <input
              type="range"
              min={10}
              max={90}
              value={revalLoad}
              onChange={(e) => setRevalLoad(Number(e.target.value))}
            />
            <span className="mono">illustrative cache cap ≈ {cacheMax.toLocaleString()} flows</span>
          </label>
        </div>
      </div>

      <section className="prose panel">
        <h3>Eviction & statistics</h3>
        <p>
          Userspace polls kernel flow stats ~1/s. Idle megaflows expire after a configurable idle time (default 10s);
          above the max size, idle time drops to shrink the table. Those same counters feed OpenFlow packet/byte stats
          and idle timeouts (hence OpenFlow stats are periodic, not instantaneous).
        </p>
        <p>
          The <strong>microflow</strong> L1 cache is simpler: a stale hint is fixed on the next packet; fixed size with
          pseudo-random replacement — no periodic flush.
        </p>
      </section>
    </SectionLayout>
  );
}

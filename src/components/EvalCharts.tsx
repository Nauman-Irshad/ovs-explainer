import { motion } from "framer-motion";
import { HIT_RATES, TABLE1, TABLE2 } from "../data/paper";
import "./EvalCharts.css";

export function EvalCharts() {
  const maxKtps = Math.max(...TABLE1.map((r) => r.ktps));

  return (
    <div className="eval-charts">
      <div className="panel eval-hits">
        <h4>Production cache hit rates (§7.1 · Rackspace)</h4>
        <div className="hit-bars">
          {(
            [
              ["Overall", HIT_RATES.overall],
              ["Busiest 25%", HIT_RATES.busiest],
              ["Slowest 25%", HIT_RATES.slowest],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="hit-row">
              <span className="hit-label">{label}</span>
              <div className="hit-track">
                <motion.div
                  className="hit-fill"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </div>
              <span className="mono hit-val">{value}%</span>
            </div>
          ))}
        </div>
        <p className="note">Caching is most effective when traffic volume is high — exactly when it matters.</p>
      </div>

      <div className="panel">
        <h4>Table 1 — Classifier optimizations (TCP CRR ktps)</h4>
        <div className="ktps-list">
          {TABLE1.map((row) => (
            <div key={row.name} className="ktps-row">
              <div className="ktps-meta">
                <span>{row.name}</span>
                <span className="mono">
                  {row.ktps} ktps · {row.flows.toLocaleString()} flows
                </span>
              </div>
              <div className="hit-track">
                <motion.div
                  className="hit-fill amber"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(row.ktps / maxKtps) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h4>Table 2 — Microflow cache effect</h4>
        <div className="table2">
          <div className="table2-head mono">
            <span>Micro</span>
            <span>Opts</span>
            <span>ktps</span>
            <span>tuples/pkt</span>
          </div>
          {TABLE2.map((row) => (
            <div key={`${row.microflows}-${row.optimizations}`} className="table2-row mono">
              <span className={row.microflows ? "on" : "off"}>{row.microflows ? "on" : "off"}</span>
              <span className={row.optimizations ? "on" : "off"}>{row.optimizations ? "on" : "off"}</span>
              <span>{row.ktps}</span>
              <span>{row.tuplesPerPkt}</span>
            </div>
          ))}
        </div>
        <p className="note">
          With optimizations on, disabling the microflow cache drops 120 → 92 ktps. Long-lived flows with microflow
          cache: ~10.6 Mpps independent of tuple count.
        </p>
      </div>

      <div className="panel eval-bridge">
        <h4>vs Linux bridge</h4>
        <p>
          Simple L2: both ~18.8 Gbps. Adding one BPDU drop rule: OVS stays flat; Linux bridge CRR falls 688→512 ktps
          and CPU jumps &gt;26× — per-packet feature cost vs OVS per-megaflow cost.
        </p>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import "./TupleSpaceVisualizer.css";

type Tuple = {
  id: string;
  fields: string;
  flows: { name: string; priority: number; matches: boolean }[];
  priMax: number;
};

const TUPLES: Tuple[] = [
  {
    id: "t-eth",
    fields: "eth_src, eth_dst",
    priMax: 100,
    flows: [
      { name: "L2 learn A", priority: 100, matches: false },
      { name: "L2 learn B", priority: 100, matches: true },
    ],
  },
  {
    id: "t-ip",
    fields: "ip_dst (/24)",
    priMax: 200,
    flows: [
      { name: "route 10.0.0.0/24", priority: 200, matches: true },
      { name: "route 10.1.0.0/24", priority: 200, matches: false },
    ],
  },
  {
    id: "t-tcp",
    fields: "ip_dst, tcp_dst",
    priMax: 300,
    flows: [
      { name: "ACL deny :25", priority: 300, matches: false },
      { name: "ACL allow :80", priority: 250, matches: false },
    ],
  },
];

const PACKETS = [
  {
    id: "web",
    label: "TCP → 10.0.0.5:80",
    desc: "Matches L2 + IP route; TCP ACL miss",
    hits: { "t-eth": true, "t-ip": true, "t-tcp": false },
  },
  {
    id: "smtp",
    label: "TCP → 10.0.0.5:25",
    desc: "Would hit high-priority ACL if present",
    hits: { "t-eth": true, "t-ip": true, "t-tcp": false },
  },
  {
    id: "other",
    label: "IP → 10.9.0.1",
    desc: "Only L2 match in this toy table",
    hits: { "t-eth": true, "t-ip": false, "t-tcp": false },
  },
];

export function TupleSpaceVisualizer() {
  const [packetId, setPacketId] = useState(PACKETS[0].id);
  const [phase, setPhase] = useState(0);
  const [prioritySort, setPrioritySort] = useState(true);

  const packet = PACKETS.find((p) => p.id === packetId)!;

  const order = useMemo(() => {
    const list = [...TUPLES];
    if (prioritySort) list.sort((a, b) => b.priMax - a.priMax);
    return list;
  }, [prioritySort]);

  const best = useMemo(() => {
    let winner: { tuple: string; name: string; priority: number } | null = null;
    for (const t of order) {
      if (prioritySort && winner && winner.priority >= t.priMax) break;
      const tupleHit = packet.hits[t.id as keyof typeof packet.hits];
      if (tupleHit) {
        const flow = t.flows.find((f) => f.matches) ?? t.flows[0];
        if (!winner || flow.priority > winner.priority) {
          winner = { tuple: t.id, name: flow.name, priority: flow.priority };
        }
      }
    }
    return winner;
  }, [order, packet, prioritySort]);

  const runLookup = () => {
    setPhase(0);
    let i = 0;
    const tick = () => {
      i += 1;
      setPhase(i);
      if (i <= order.length) window.setTimeout(tick, 700);
    };
    window.setTimeout(tick, 200);
  };

  return (
    <div className="tsv panel">
      <div className="tsv-toolbar">
        <div className="tsv-packets">
          {PACKETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`btn${packetId === p.id ? " btn-primary" : ""}`}
              onClick={() => {
                setPacketId(p.id);
                setPhase(0);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <label className="tsv-toggle">
          <input
            type="checkbox"
            checked={prioritySort}
            onChange={(e) => {
              setPrioritySort(e.target.checked);
              setPhase(0);
            }}
          />
          Priority-sorted tuples (§5.2)
        </label>
        <button type="button" className="btn btn-primary" onClick={runLookup}>
          Run lookup
        </button>
      </div>

      <p className="tsv-desc">{packet.desc}</p>

      <div className="tsv-tables">
        {order.map((t, idx) => {
          const probed = phase > idx;
          const probing = phase === idx + 1;
          const hit = packet.hits[t.id as keyof typeof packet.hits];
          const skipped =
            prioritySort &&
            best &&
            phase > 0 &&
            idx >= phase &&
            best.priority >= t.priMax &&
            order.slice(0, idx).some((x) => packet.hits[x.id as keyof typeof packet.hits]);

          return (
            <motion.div
              key={t.id}
              className={`tsv-tuple${probing ? " probing" : ""}${probed && hit ? " hit" : ""}${skipped ? " skipped" : ""}`}
              animate={{ scale: probing ? 1.02 : 1 }}
            >
              <div className="tsv-tuple-head">
                <span className="mono">tuple {idx + 1}</span>
                <span className="tag">pri_max {t.priMax}</span>
              </div>
              <div className="tsv-fields mono">{t.fields}</div>
              <ul>
                {t.flows.map((f) => (
                  <li key={f.name}>
                    <span>{f.name}</span>
                    <span className="mono">p={f.priority}</span>
                  </li>
                ))}
              </ul>
              {probing && (
                <span className={`tag ${hit ? "tag-hit" : "tag-miss"}`}>{hit ? "match" : "no match"}</span>
              )}
              {skipped && phase > order.length && <span className="tag">skipped</span>}
            </motion.div>
          );
        })}
      </div>

      {phase > order.length && best && (
        <div className="tsv-result">
          <span className="tag tag-hit">Winner</span>
          <strong>{best.name}</strong>
          <span className="mono">priority {best.priority}</span>
          {prioritySort && (
            <p className="note" style={{ margin: "0.5rem 0 0" }}>
              With priority sorting, search can stop once remaining tuples have pri_max ≤ best match.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

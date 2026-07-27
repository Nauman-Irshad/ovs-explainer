import { useMemo, useState } from "react";
import { SAMPLE_FLOWS } from "../data/paper";
import "./ClassifierOptsStepper.css";

type Opts = {
  prioritySort: boolean;
  staged: boolean;
  prefix: boolean;
};

type Packet = {
  id: string;
  label: string;
  ipDst: string;
  tcp: boolean;
  tcpSrc?: number;
  tcpDst?: number;
};

const PACKETS: Packet[] = [
  { id: "p2", label: "IP → 11.2.3.4 (match flow #2)", ipDst: "11.2.3.4", tcp: false },
  { id: "p4", label: "IP → 9.1.1.50 (match flow #4)", ipDst: "9.1.1.50", tcp: false },
  { id: "p3", label: "TCP → 9.1.1.1:10 (match flow #3)", ipDst: "9.1.1.1", tcp: true, tcpSrc: 10, tcpDst: 10 },
  { id: "other", label: "TCP → 9.1.1.1:80 (fall to #4 path)", ipDst: "9.1.1.1", tcp: true, tcpSrc: 1000, tcpDst: 80 },
];

function ipInPrefix(ip: string, prefix: string): boolean {
  const [net, lenStr] = prefix.split("/");
  const len = Number(lenStr);
  const toNum = (s: string) =>
    s.split(".").reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0;
  const mask = len === 0 ? 0 : (~0 << (32 - len)) >>> 0;
  return (toNum(ip) & mask) === (toNum(net) & mask);
}

function megaflowBits(packet: Packet, opts: Opts): string[] {
  const bits = new Set<string>();

  // Baseline naïve: any TCP field in table forces TCP ports on all megaflows
  if (!opts.prioritySort && !opts.staged && !opts.prefix) {
    bits.add("eth_type=IP");
    bits.add(`ip_dst=${packet.ipDst}/32`);
    // Flow #3 matches TCP ports → naïve megaflows always include them
    bits.add(`tcp_src=${packet.tcpSrc ?? "*"}`);
    bits.add(`tcp_dst=${packet.tcpDst ?? "*"}`);
    return [...bits];
  }

  bits.add("eth_type=IP");

  // Match which flow wins
  const match2 = ipInPrefix(packet.ipDst, "11.0.0.0/16");
  const match3 =
    packet.tcp && packet.ipDst === "9.1.1.1" && packet.tcpSrc === 10 && packet.tcpDst === 10;
  const match4 = ipInPrefix(packet.ipDst, "9.1.1.0/24");

  if (match2 && opts.prioritySort) {
    // Never consult flow #3 (lower priority after #2 match)
    if (opts.prefix) bits.add("ip_dst=11.0.0.0/16");
    else bits.add(`ip_dst=${packet.ipDst}/32`);
    return [...bits];
  }

  if (match3) {
    bits.add("ip_proto=TCP");
    bits.add("ip_dst=9.1.1.1/32");
    bits.add("tcp_src=10");
    bits.add("tcp_dst=10");
    return [...bits];
  }

  if (match4 || packet.ipDst.startsWith("9.1.1.")) {
    if (opts.staged && packet.tcp && !match3) {
      // Staged: L3 enough to know ACL tuple (#3) cannot match wrong ports? 
      // For non-exact ACL miss on 9.1.1.1, still need ports if ACL tuple probed fully.
      // Paper: staged lets IP packets not destined to 9.1.1.1 avoid TCP ports.
      // For 9.1.1.x with wrong ports, L4 stage needed for #3 miss then #4.
      bits.add(opts.prefix ? "ip_dst=9.1.1.0/24" : `ip_dst=${packet.ipDst}/32`);
      if (!opts.staged) {
        bits.add(`tcp_src=${packet.tcpSrc}`);
        bits.add(`tcp_dst=${packet.tcpDst}`);
      } else if (packet.ipDst === "9.1.1.1") {
        // Must distinguish from flow #3
        bits.add("ip_proto=TCP");
        bits.add(`tcp_src=${packet.tcpSrc}`);
        bits.add(`tcp_dst=${packet.tcpDst}`);
      }
      return [...bits];
    }

    if (!opts.staged) {
      bits.add(opts.prefix ? "ip_dst=9.1.1.0/24" : `ip_dst=${packet.ipDst}/32`);
      bits.add(`tcp_src=${packet.tcp ? packet.tcpSrc : "*"}`);
      bits.add(`tcp_dst=${packet.tcp ? packet.tcpDst : "*"}`);
      return [...bits];
    }

    bits.add(opts.prefix ? "ip_dst=9.1.1.0/24" : `ip_dst=${packet.ipDst}/32`);
    return [...bits];
  }

  // Other IP — staged avoids L4
  if (opts.staged) {
    bits.add(opts.prefix ? `ip_dst=${packet.ipDst.split(".").slice(0, 1).join(".")}.0.0.0/8` : `ip_dst=${packet.ipDst}/32`);
    return [...bits];
  }

  bits.add(`ip_dst=${packet.ipDst}/32`);
  bits.add("tcp_src=*");
  bits.add("tcp_dst=*");
  return [...bits];
}

function specificity(bits: string[]): number {
  // Rough: count non-wildcard field pieces
  return bits.filter((b) => !b.includes("*")).length + bits.filter((b) => b.includes("/32")).length;
}

export function ClassifierOptsStepper() {
  const [packetId, setPacketId] = useState(PACKETS[0].id);
  const [opts, setOpts] = useState<Opts>({
    prioritySort: false,
    staged: false,
    prefix: false,
  });

  const packet = PACKETS.find((p) => p.id === packetId)!;
  const bits = useMemo(() => megaflowBits(packet, opts), [packet, opts]);
  const score = specificity(bits);

  const toggle = (key: keyof Opts) => setOpts((o) => ({ ...o, [key]: !o[key] }));

  return (
    <div className="cos panel">
      <div className="cos-flows">
        <h4>Sample OpenFlow table (§7.2)</h4>
        <ol>
          {SAMPLE_FLOWS.map((f) => (
            <li key={f.id}>
              <span className="mono">#{f.id}</span> {f.match}{" "}
              <span className="tag">pri {f.priority}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="cos-controls">
        <div className="cos-packets">
          {PACKETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`btn${packetId === p.id ? " btn-primary" : ""}`}
              onClick={() => setPacketId(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="cos-opts">
          <label>
            <input type="checkbox" checked={opts.prioritySort} onChange={() => toggle("prioritySort")} />
            Priority sorting (§5.2)
          </label>
          <label>
            <input type="checkbox" checked={opts.staged} onChange={() => toggle("staged")} />
            Staged lookup L2→L4 (§5.3)
          </label>
          <label>
            <input type="checkbox" checked={opts.prefix} onChange={() => toggle("prefix")} />
            Prefix tracking (§5.4)
          </label>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setOpts({ prioritySort: true, staged: true, prefix: true })}
          >
            Enable all
          </button>
        </div>
      </div>

      <div className="cos-result">
        <div className="cos-result-head">
          <h4>Generated megaflow match</h4>
          <span className="tag tag-amber">specificity ~{score}</span>
        </div>
        <div className="cos-bits">
          {bits.map((b) => (
            <span key={b} className="cos-bit mono">
              {b}
            </span>
          ))}
        </div>
        <p className="note">
          Fewer / more-specific bits → better cache hit rates. Naïve tracking of every consulted field can collapse
          megaflows into microflows when one ACL matches TCP ports.
        </p>
      </div>
    </div>
  );
}

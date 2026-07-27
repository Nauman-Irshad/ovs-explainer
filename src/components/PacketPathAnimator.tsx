import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./PacketPathAnimator.css";

type Step = {
  id: string;
  label: string;
  detail: string;
  node: "nic" | "kernel" | "userspace" | "controller" | "out";
  kind: "miss" | "hit" | "classify" | "install" | "forward" | "idle";
};

const FIRST_PACKET: Step[] = [
  {
    id: "arrive",
    label: "Packet arrives",
    detail: "From a VM vNIC or physical NIC into the kernel datapath.",
    node: "nic",
    kind: "idle",
  },
  {
    id: "miss",
    label: "Cache miss",
    detail: "No matching megaflow/microflow — datapath upcalls to ovs-vswitchd.",
    node: "kernel",
    kind: "miss",
  },
  {
    id: "classify",
    label: "OpenFlow classify",
    detail: "Userspace walks OpenFlow tables (often many stages), gathers actions.",
    node: "userspace",
    kind: "classify",
  },
  {
    id: "install",
    label: "Install cache entry",
    detail: "Actions returned to the datapath and cached for similar future packets.",
    node: "kernel",
    kind: "install",
  },
  {
    id: "fwd1",
    label: "Forward",
    detail: "Packet is modified/sent on ports or tunnels per the OpenFlow actions.",
    node: "out",
    kind: "forward",
  },
];

const LATER_PACKET: Step[] = [
  {
    id: "arrive2",
    label: "Packet arrives",
    detail: "Same flow (or matching megaflow aggregate) enters the datapath.",
    node: "nic",
    kind: "idle",
  },
  {
    id: "hit",
    label: "Cache hit",
    detail: "Kernel applies cached actions — no trip to userspace.",
    node: "kernel",
    kind: "hit",
  },
  {
    id: "fwd2",
    label: "Fast path forward",
    detail: "Forwarding stays in-kernel, conserving hypervisor CPU.",
    node: "out",
    kind: "forward",
  },
];

type Mode = "first" | "later";

type Props = {
  compact?: boolean;
};

export function PacketPathAnimator({ compact = false }: Props) {
  const [mode, setMode] = useState<Mode>("first");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  const steps = mode === "first" ? FIRST_PACKET : LATER_PACKET;
  const current = steps[step];

  const reset = useCallback(() => setStep(0), []);

  useEffect(() => {
    setStep(0);
  }, [mode]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      setStep((s) => (s + 1) % steps.length);
    }, 2200);
    return () => window.clearTimeout(t);
  }, [playing, step, steps.length]);

  const activeNode = current.node;

  return (
    <div className={`ppa panel panel-grid${compact ? " ppa-compact" : ""}`}>
      <div className="ppa-toolbar">
        <div className="ppa-modes">
          <button
            type="button"
            className={`btn${mode === "first" ? " btn-primary" : ""}`}
            onClick={() => setMode("first")}
          >
            First packet (miss)
          </button>
          <button
            type="button"
            className={`btn${mode === "later" ? " btn-primary" : ""}`}
            onClick={() => setMode("later")}
          >
            Subsequent (hit)
          </button>
        </div>
        <div className="ppa-controls">
          <button type="button" className="btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(steps.length - 1, s + 1));
            }}
            disabled={step === steps.length - 1}
          >
            Next
          </button>
          <button type="button" className="btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <div className="ppa-diagram" aria-hidden>
        <div className={`ppa-node${activeNode === "controller" ? " active" : ""}`}>
          <span className="ppa-node-label">Controller</span>
          <span className="ppa-node-sub">OpenFlow · OVSDB</span>
        </div>

        <div className="ppa-row">
          <div className={`ppa-node${activeNode === "nic" ? " active" : ""}`}>
            <span className="ppa-node-label">NIC / VM</span>
            <span className="ppa-node-sub">Ingress</span>
          </div>

          <div className="ppa-wire">
            <AnimatePresence>
              {(activeNode === "nic" || activeNode === "kernel") && (
                <motion.span
                  key={`pkt-${step}`}
                  className={`ppa-pkt kind-${current.kind}`}
                  initial={{ left: "0%", opacity: 0 }}
                  animate={{ left: "70%", opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                />
              )}
            </AnimatePresence>
          </div>

          <div className={`ppa-node kernel${activeNode === "kernel" ? " active" : ""}`}>
            <span className="ppa-node-label">Kernel datapath</span>
            <span className="ppa-node-sub">Microflow + megaflow</span>
          </div>

          <div className="ppa-wire vertical-hint">
            <AnimatePresence>
              {(current.kind === "miss" || current.kind === "classify" || current.kind === "install") && (
                <motion.span
                  key={`up-${step}`}
                  className={`ppa-pkt kind-${current.kind}`}
                  initial={{ top: "10%", opacity: 0 }}
                  animate={{ top: "70%", opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  style={{ position: "absolute", left: "50%" }}
                />
              )}
            </AnimatePresence>
          </div>

          <div className={`ppa-node${activeNode === "userspace" ? " active" : ""}`}>
            <span className="ppa-node-label">ovs-vswitchd</span>
            <span className="ppa-node-sub">Userspace</span>
          </div>

          <div className="ppa-wire">
            <AnimatePresence>
              {current.kind === "forward" && (
                <motion.span
                  key={`out-${step}`}
                  className="ppa-pkt kind-forward"
                  initial={{ left: "0%", opacity: 0 }}
                  animate={{ left: "70%", opacity: 1 }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </AnimatePresence>
          </div>

          <div className={`ppa-node${activeNode === "out" ? " active" : ""}`}>
            <span className="ppa-node-label">Egress</span>
            <span className="ppa-node-sub">Port / tunnel</span>
          </div>
        </div>
      </div>

      <div className="ppa-status">
        <span className={`tag tag-${current.kind === "hit" ? "hit" : current.kind === "miss" ? "miss" : "amber"}`}>
          Step {step + 1}/{steps.length}
        </span>
        <div>
          <strong>{current.label}</strong>
          <p>{current.detail}</p>
        </div>
      </div>

      <ol className="ppa-steps">
        {steps.map((s, i) => (
          <li key={s.id} className={i === step ? "current" : i < step ? "done" : ""}>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(i);
              }}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

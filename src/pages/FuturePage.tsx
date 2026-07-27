import { Link } from "react-router-dom";
import { SectionLayout } from "../components/SectionLayout";
import "./FuturePage.css";

const FUTURE = [
  {
    title: "Stateful processing (§8.1)",
    body: "Local controllers for ARP/L3 state; kernel connection tracking exposed as OpenFlow metadata (new/established/related) for stateful ACLs without duplicating the networking stack.",
  },
  {
    title: "Userspace networking (§8.2)",
    body: "DPDK and netmap paths for NFV — shared-memory fast path. Early results: the same caching architecture still pays off outside the kernel.",
  },
  {
    title: "Hardware offload (§8.3)",
    body: "Prefer accelerating classification (e.g. enhanced Flow Director reporting the rule) over replacing the soft switch with a fixed NIC switch — keep actions flexible on the host CPU.",
  },
];

export function FuturePage() {
  return (
    <SectionLayout
      kicker="§8–9 Ongoing work & conclusion"
      title="Where OVS goes next"
      lead="The paper closes by sketching stateful offloads, userspace I/O, and NIC help for megaflow classification — without abandoning the cache-centric design."
    >
      <div className="future-grid">
        {FUTURE.map((f) => (
          <article key={f.title} className="panel future-card">
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        ))}
      </div>

      <section className="prose panel conclusion">
        <h3>§9 Conclusion</h3>
        <p>
          Open vSwitch began simple and grew a deliberately more complex design so multi-tenant datacenter workloads
          could keep OpenFlow generality without burning the hypervisor. In that environment, the authors expect OVS
          to diverge further from traditional network appliances — not converge.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to overview
        </Link>
      </section>
    </SectionLayout>
  );
}

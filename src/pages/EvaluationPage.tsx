import { SectionLayout } from "../components/SectionLayout";
import { EvalCharts } from "../components/EvalCharts";

export function EvaluationPage() {
  return (
    <SectionLayout
      kicker="§7 Evaluation"
      title="Production + microbenchmarks"
      lead="Rackspace multi-tenant hypervisors show small megaflow tables and high hit rates under load. Lab tests quantify each classifier optimization and the microflow layer."
    >
      <EvalCharts />

      <section className="prose panel">
        <h3>Production snapshot</h3>
        <ul>
          <li>50% of hypervisors: mean megaflows ≤ 107; 99th percentile of max still ~7k.</li>
          <li>99% see &lt; 79k cache-hit pps and &lt; 1.5k flow setups/s into userspace.</li>
          <li>80% of hypervisors averaged ≤ 5% CPU on <code>ovs-vswitchd</code> (goal).</li>
          <li>
            Outliers at &gt;100% CPU traced to a prefix-tracking bug (ICMP type/code poisoning TCP port wildcards) —
            fixed in OVS 2.3.
          </li>
        </ul>
      </section>
    </SectionLayout>
  );
}

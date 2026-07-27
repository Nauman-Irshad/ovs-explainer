import { SectionLayout } from "../components/SectionLayout";
import { TupleSpaceVisualizer } from "../components/TupleSpaceVisualizer";

export function ClassificationPage() {
  return (
    <SectionLayout
      kicker="§3.2 Packet Classification"
      title="Tuple space search"
      lead="OpenFlow matches are wide and sparse. OVS uses tuple space search in both kernel and userspace: one hash table per distinct match mask, O(1) updates, memory linear in the number of flows."
    >
      <TupleSpaceVisualizer />

      <section className="prose panel">
        <h3>Why this classifier?</h3>
        <ul>
          <li>
            <strong>O(1) updates</strong> — a flow add/remove is one hash operation. Critical when a central controller
            churns state across thousands of hypervisors.
          </li>
          <li>
            <strong>Arbitrary fields</strong> — no algorithmic rewrite when OpenFlow grows new match fields.
          </li>
          <li>
            <strong>Linear memory</strong> — unlike some decision-tree classifiers that blow up with flow count.
          </li>
        </ul>
        <p>
          Cost: a lookup may probe every tuple. Long SDN pipelines (NVP ≈ 15+ table lookups per packet) amplify that —
          which is why reducing average lookups via caching and §5 optimizations matters more than a single fancy
          classifier.
        </p>
      </section>
    </SectionLayout>
  );
}

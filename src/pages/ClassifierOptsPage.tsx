import { SectionLayout } from "../components/SectionLayout";
import { ClassifierOptsStepper } from "../components/ClassifierOptsStepper";

export function ClassifierOptsPage() {
  return (
    <SectionLayout
      kicker="§5 Caching-aware Packet Classification"
      title="Smarter megaflows"
      lead="Bit-tracking alone over-matches: one TCP ACL in the table can force every megaflow to pin TCP ports. Four optimizations reclaim aggregation."
    >
      <ClassifierOptsStepper />

      <section className="prose panel">
        <h3>The four ideas</h3>
        <ul>
          <li>
            <strong>Priority sorting (§5.2)</strong> — search tuples by descending <code>pri_max</code>; stop when no
            better match is possible.
          </li>
          <li>
            <strong>Staged lookup (§5.3)</strong> — each tuple is four staged hashes (metadata → L2 → L3 → L4). Early
            miss means the megaflow need only match fields up to that stage.
          </li>
          <li>
            <strong>Prefix tracking (§5.4)</strong> — tries on IP (and later L4 ports) so a /32 host ACL does not force
            all megaflows to /32.
          </li>
          <li>
            <strong>Classifier partitioning (§5.5)</strong> — skip tuples whose metadata (e.g. pipeline stage register)
            cannot match.
          </li>
        </ul>
        <p className="note">Approximations bias toward matching more bits than necessary — never fewer (correctness first).</p>
      </section>
    </SectionLayout>
  );
}

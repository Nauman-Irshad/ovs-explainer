import { SectionLayout } from "../components/SectionLayout";
import { CacheLayersDemo } from "../components/CacheLayersDemo";
import { PacketPathAnimator } from "../components/PacketPathAnimator";

export function CachingPage() {
  return (
    <SectionLayout
      kicker="§4 Flow Cache Design"
      title="Microflows, then megaflows"
      lead="Caching evolved from an exact-match microflow kernel cache to a two-layer design: microflow hint + megaflow classifier that aggregates traffic."
    >
      <CacheLayersDemo />

      <section className="prose panel">
        <h3>§4.1 Microflow caching</h3>
        <p>
          The kernel module became a simple exact-match hash over all OpenFlow fields — easy to upstream vs a full
          in-kernel OpenFlow classifier. Fine-grained entries mean flow <em>setup</em> rate dominates; OVS batching,
          multithreaded setup, cuckoo hashing, and RCU cut that latency.
        </p>
        <h3>§4.2 Megaflow caching</h3>
        <p>
          Short-lived connections thrash microflows. Megaflows are a single priority-less table of disjoint wildcard
          entries that collapse the userspace pipeline. Userspace builds them <em>reactively</em> by tracking which
          header bits the OpenFlow classify actually consulted.
        </p>
        <p>
          Megaflow lookup can cost more hashes than a microflow, so the microflow cache remains L1: map connection →
          megaflow after the first packet.
        </p>
      </section>

      <PacketPathAnimator compact />
    </SectionLayout>
  );
}

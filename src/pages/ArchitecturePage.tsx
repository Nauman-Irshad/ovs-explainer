import { SectionLayout } from "../components/SectionLayout";
import { PacketPathAnimator } from "../components/PacketPathAnimator";

export function ArchitecturePage() {
  return (
    <SectionLayout
      kicker="§3 Design"
      title="Architecture: kernel datapath + userspace"
      lead="Two components steer every packet: a portable userspace daemon (ovs-vswitchd) and an OS-specific kernel datapath that caches forwarding decisions."
    >
      <PacketPathAnimator />

      <section className="prose panel">
        <h3>How the pieces fit (Figure 1)</h3>
        <ul>
          <li>
            <strong>Kernel datapath</strong> receives packets first. On a hit it applies cached <em>actions</em> (output
            ports/tunnels, modify, sample, drop).
          </li>
          <li>
            On a <strong>miss</strong>, the packet goes to <code>ovs-vswitchd</code>, which matches OpenFlow tables,
            returns actions, and usually installs a cache entry for similar packets.
          </li>
          <li>
            <strong>OpenFlow</strong> programs ephemeral forwarding; <strong>OVSDB</strong> /
            <code>ovsdb-server</code> holds durable config (ports, controllers, QoS, STP, …).
          </li>
        </ul>
        <p className="note">
          From the controller’s view, caching and the kernel/userspace split are invisible — every packet still
          “visits” OpenFlow tables.
        </p>
      </section>

      <section className="prose panel">
        <h3>OpenFlow as a programming model (§3.3)</h3>
        <p>
          Early reactive microflow programming did not scale. Proactive wildcard tables hit the cross-product problem,
          so OVS added <code>resubmit</code> (multi-table / recursive lookups) and <strong>registers</strong> for
          temporary metadata — enough for logical L2/L3 pipelines (e.g. VMware NVP) overlaid on one physical OpenFlow
          pipeline.
        </p>
      </section>
    </SectionLayout>
  );
}

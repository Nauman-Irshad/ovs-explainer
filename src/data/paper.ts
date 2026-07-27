export const PAPER = {
  title: "The Design and Implementation of Open vSwitch",
  venue: "NSDI ’15",
  authors:
    "Ben Pfaff, Justin Pettit, Teemu Koponen, Ethan Jackson, Andy Zhou, Jarno Rajahalme, Jesse Gross, Alex Wang, Joe Stringer, Pravin Shelar, Keith Amidon, Martín Casado",
  usenix:
    "https://www.usenix.org/conference/nsdi15/technical-sessions/presentation/pfaff",
};

/** Sample OpenFlow-style flows from §7.2 / Table 1 discussion */
export const SAMPLE_FLOWS = [
  { id: 1, priority: 400, match: "arp", label: "ARP", bits: ["eth_type=ARP"] },
  {
    id: 2,
    priority: 300,
    match: "ip,ip_dst=11.1.1.1/16",
    label: "IP /16",
    bits: ["eth_type=IP", "ip_dst=11.0.0.0/16"],
  },
  {
    id: 3,
    priority: 200,
    match: "tcp,ip_dst=9.1.1.1,tcp_src=10,tcp_dst=10",
    label: "TCP ACL",
    bits: ["eth_type=IP", "ip_proto=TCP", "ip_dst=9.1.1.1/32", "tcp_src=10", "tcp_dst=10"],
  },
  {
    id: 4,
    priority: 100,
    match: "ip,ip_dst=9.1.1.1/24",
    label: "IP /24",
    bits: ["eth_type=IP", "ip_dst=9.1.1.0/24"],
  },
] as const;

export type EvalOptRow = {
  name: string;
  ktps: number;
  flows: number;
  masks: number;
  cpuUser: number;
  cpuKernel: number;
};

/** Table 1 from the paper */
export const TABLE1: EvalOptRow[] = [
  { name: "Megaflows disabled", ktps: 37, flows: 1051884, masks: 1, cpuUser: 45, cpuKernel: 40 },
  { name: "No optimizations", ktps: 56, flows: 905758, masks: 3, cpuUser: 37, cpuKernel: 40 },
  { name: "Priority sorting only", ktps: 57, flows: 794124, masks: 4, cpuUser: 39, cpuKernel: 45 },
  { name: "Prefix tracking only", ktps: 95, flows: 13, masks: 10, cpuUser: 0, cpuKernel: 15 },
  { name: "Staged lookup only", ktps: 115, flows: 14, masks: 13, cpuUser: 0, cpuKernel: 15 },
  { name: "All optimizations", ktps: 117, flows: 15, masks: 14, cpuUser: 0, cpuKernel: 20 },
];

export type MicroflowRow = {
  microflows: boolean;
  optimizations: boolean;
  ktps: number;
  tuplesPerPkt: number;
};

/** Table 2 from the paper */
export const TABLE2: MicroflowRow[] = [
  { microflows: true, optimizations: true, ktps: 120, tuplesPerPkt: 1.68 },
  { microflows: false, optimizations: true, ktps: 92, tuplesPerPkt: 3.21 },
  { microflows: true, optimizations: false, ktps: 56, tuplesPerPkt: 1.29 },
  { microflows: false, optimizations: false, ktps: 56, tuplesPerPkt: 2.45 },
];

export const HIT_RATES = {
  overall: 97.7,
  busiest: 98.0,
  slowest: 74.7,
};

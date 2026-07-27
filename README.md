# Open vSwitch Interactive Explainer

Interactive website for **The Design and Implementation of Open vSwitch** (Pfaff et al., NSDI ’15).

Walks through architecture, tuple-space classification, microflow/megaflow caching, classifier optimizations, cache invalidation, and evaluation — with step-through animations.

## Run locally

```bash
cd ovs-explainer
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Deploy (GitHub Pages)

**Live site:** https://nauman-irshad.github.io/ovs-explainer/

```bash
npm run build
npx gh-pages -d dist
```

Or push to `main` after granting the `workflow` scope so `.github/workflows/deploy.yml` can auto-deploy.

## Sections

| Path | Paper |
|------|--------|
| `/` | Overview & design constraints (§1–2) |
| `/architecture` | Kernel + userspace path (§3) |
| `/classification` | Tuple space search (§3.2) |
| `/caching` | Microflow / megaflow (§4) |
| `/classifier-opts` | Priority sort, staged lookup, prefix tracking (§5) |
| `/invalidation` | Revalidation & eviction (§6) |
| `/evaluation` | Rackspace + Table 1/2 (§7) |
| `/future` | Ongoing work & conclusion (§8–9) |

Demos are simplified teaching models of the paper, not a live Open vSwitch instance.

Paper: https://www.usenix.org/conference/nsdi15/technical-sessions/presentation/pfaff

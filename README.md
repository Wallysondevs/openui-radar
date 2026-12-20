# OpenUI Radar (`openui-radar`)

**Zero-Chat Competitive Intelligence, Pricing Teardown & SaaS Unit-Economics War-Room Powered by OpenUI Lang 1.0 + Monid Tool Layer**

**Live Executive War-Room:** [https://wallysondevs.github.io/openui-radar/](https://wallysondevs.github.io/openui-radar/) · **1080p Showcase Video:** [Watch Demo MP4](https://github.com/Wallysondevs/openui-radar/releases/tag/v1.0.0)

Built for the **OpenUI "Burn the Chat" Buildathon — Track 02: Application ("Slow Burn") + Monid Tool Gateway Integration**.

Founders, PMs, and GTM teams waste hours stitching together 15 browser tabs and scrolling through ChatGPT prose walls to compare competitors, audit SaaS pricing tiers, and model 12-month ARR. **OpenUI Radar** eliminates the chat window completely: enter any domain or SaaS thesis, and AI streams **the exact decision screen for each moment** via `@openuidev/react-lang`.

![OpenUI Radar Executive War-Room](public/og-banner.jpg)

---

## Core Capabilities

- **Zero-Chat Multi-Screen Drill-Down (`@DrillDownCompetitor` / `@BackToOverview`)**:
  - Click any row in the `CompetitorMatrix` (`Jira Software`, `Linear`, `Firebase`, `Calendly`, or any custom domain) to stream a dedicated 4-pillar **Competitor Teardown Battlecard** (Pricing Vulnerability, UX Friction, SEO Wedge, 30-Day Outbound Playbook) without typing a word.
- **Two-Way Reactive `$state` SaaS Financial Simulator (`RevenueSimulator`)**:
  - Drag `$seatPrice`, `$monthlySignups`, `$conversionPct`, `$churnPct`, and `$cacUsd` sliders to recalculate **12-Month Projected ARR (`@ProjectArr`)**, **LTV:CAC Ratio (`@ComputeLtvCac`)**, **CAC Payback Months**, and a live 12-month Net MRR SVG growth curve at 60 FPS.
- **1-Click Strategic Pivots via `mergeStatements()`**:
  - Click any `PlayCard` (*Aggressive PLG Undercut*, *AI Triage Copilot Tier*, *Enterprise Security Wedge*, *Open-Core Viral Loop*) to stream compact OpenUI Lang patches directly onto the live financial model.
- **Native Monid Tool Gateway (`https://api.monid.ai/v1/*`) + Live DNS Resolution**:
  - Implements `<Renderer toolProvider={...} />` backed by Monid's official `POST /v1/discover → /v1/inspect → /v1/run` protocol (including `BLOCKED` workspace budget/cap guardrail reporting) alongside real-time public `dns.google` domain verification.

---

## Quickstart

```bash
git clone https://github.com/Wallysondevs/openui-radar.git
cd openui-radar
npm install
npx vitest run
npm run dev
```

## License

MIT

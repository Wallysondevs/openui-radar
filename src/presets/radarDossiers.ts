export interface RadarDossier {
  id: string;
  label: string;
  domain: string;
  badge: string;
  code: string;
}

export const RADAR_DOSSIERS: RadarDossier[] = [
  {
    id: "linear_pm",
    label: "Linear.app · Dev Issue Tracking",
    domain: "linear.app",
    badge: "B2B DevTools",
    code: `$seatPrice = 16
$monthlySignups = 2400
$conversionPct = 8.5
$churnPct = 2.2
$cacUsd = 135

signals = Query("market_signals", { target: "linear.app" })

root = RadarBoard("Market Overview & Pricing War-Room", signals, [
  brief,
  kpis,
  matrix,
  scorecard,
  simulator,
  playbook
])
brief = ExecutiveBriefHeader(
  "Linear.app vs Issue & Product Operations Landscape",
  "B2B DevTools · Project Tracking",
  "$11.4B Global Agile & DevOps",
  "High (60fps Local-First Sync + Craft)",
  "Incumbents bloat workflows with slow custom fields; winning challenger wedge combines sub-50ms local-first keyboard UX with autonomous PR-to-issue triage.",
  null
)
kpis = KpiStrip([
  KpiMetric("Projected 12M ARR", @ProjectArr($seatPrice, $monthlySignups, $conversionPct, $churnPct), "$", "Live Reactive Model", "emerald"),
  KpiMetric("SaaS LTV : CAC", @ComputeLtvCac($seatPrice, $churnPct, $cacUsd), "x", "Target > 3.0x Benchmark", "indigo"),
  KpiMetric("Recommended Seat Price", $seatPrice, "$/mo", "vs $17.50 Market Median", "amber"),
  KpiMetric("Net Monthly Retention", 100 - $churnPct, "%", "Best-in-Class PLG Cohort", "emerald")
])
matrix = CompetitorMatrix("Live Competitor Pricing & Wedge Matrix", "Enriched via Monid Tool Layer + Public Domain Signals", [
  CompetitorRow("Jira Software", "atlassian.com", "$8.60–$17/seat", "Enterprise Governance & ITIL", "3–5s page loads & admin bloat", 88, @DrillDownCompetitor("Jira Software", "atlassian.com", "enterprise_bloat")),
  CompetitorRow("Linear", "linear.app", "$10–$16/seat", "High-Craft Speed & Git Sync", "Limited non-eng cross-dept CRM views", 84, @DrillDownCompetitor("Linear", "linear.app", "speed_moat")),
  CompetitorRow("Shortcut", "shortcut.com", "$8.50–$16/seat", "Mid-Market Squads & Docs", "Weaker AI agent workflow native hooks", 62, @DrillDownCompetitor("Shortcut", "shortcut.com", "midmarket")),
  CompetitorRow("Plane.so", "plane.so", "$0–$8/seat", "Open-Source Self-Hosted", "Smaller enterprise compliance ecosystem", 71, @DrillDownCompetitor("Plane.so", "plane.so", "opensource_wedge"))
])
scorecard = PositioningScorecard("Differentiation Wedge vs Incumbents", [
  AxisScore("Interaction Speed (<50ms Sync)", 96, 54),
  AxisScore("Autonomous Agent / MCP Triage", 94, 48),
  AxisScore("Zero-Admin Onboarding (<2 min)", 91, 42),
  AxisScore("Enterprise SOC2 / SAML Readiness", 78, 89)
])
simulator = RevenueSimulator("Interactive PLG Unit-Economics Simulator", $seatPrice, $monthlySignups, $conversionPct, $churnPct, $cacUsd)
playbook = StrategicPlaybook("1-Click Strategic Pricing Pivots (mergeStatements)", [
  PlayCard("Aggressive PLG Undercut ($12/seat)", "+42% Conversion", "Capture Jira-fatigued 15–80 person startups with unlimited free viewers and $12/mo active builders.", @ExecuteStrategy("plg_undercut", "Pivot to $12/seat high-velocity PLG")),
  PlayCard("AI Triage Copilot Tier ($29/seat)", "+81% Expansion ARR", "Bundle autonomous PR spec-check and Sentry root-cause clustering into a high-margin $29 Pro seat.", @ExecuteStrategy("ai_copilot_tier", "Launch $29/seat AI Triage Pro tier")),
  PlayCard("Enterprise Security Wedge ($49/seat)", "1.2% Churn Floor", "Target regulated fintech/healthtech engineering orgs with BYOC audit logs and dedicated SLA.", @ExecuteStrategy("enterprise_upmarket", "Shift upmarket to $49/seat Enterprise")),
  PlayCard("Open-Core Viral Loop ($19/seat)", "CAC -$55 Drop", "Release self-hosted Docker community edition to cut paid CAC from $135 down to $80.", @ExecuteStrategy("opencore_loop", "Activate Open-Core CAC reduction loop"))
])`,
  },
  {
    id: "supabase_db",
    label: "Supabase.com · AI Cloud Postgres",
    domain: "supabase.com",
    badge: "Cloud Infra",
    code: `$seatPrice = 25
$monthlySignups = 4200
$conversionPct = 7.0
$churnPct = 2.8
$cacUsd = 110

signals = Query("market_signals", { target: "supabase.com" })

root = RadarBoard("Cloud Database & BaaS War-Room", signals, [
  brief,
  kpis,
  matrix,
  scorecard,
  simulator,
  playbook
])
brief = ExecutiveBriefHeader(
  "Supabase.com vs Serverless Database & BaaS Market",
  "Cloud Infrastructure · Postgres & Auth",
  "$46B Cloud Database & BaaS",
  "High (Open-Source Postgres + Instant DX)",
  "Developers reject proprietary NoSQL lock-in; combining pure Postgres + pgvector + instant branching captures AI-native builders from day zero.",
  null
)
kpis = KpiStrip([
  KpiMetric("Projected 12M ARR", @ProjectArr($seatPrice, $monthlySignups, $conversionPct, $churnPct), "$", "Usage + Pro Base", "emerald"),
  KpiMetric("SaaS LTV : CAC", @ComputeLtvCac($seatPrice, $churnPct, $cacUsd), "x", "Developer Word-of-Mouth", "indigo"),
  KpiMetric("Base Plan ARPU", $seatPrice, "$/mo", "Before Compute Overages", "amber"),
  KpiMetric("Monthly Retention", 100 - $churnPct, "%", "Sticky Data Gravity", "emerald")
])
matrix = CompetitorMatrix("Cloud DB & BaaS Competitor Matrix", "Click any competitor to open deep-dive architectural & pricing teardown", [
  CompetitorRow("Firebase", "firebase.google.com", "Pay-as-you-go", "Mobile Auth & Realtime NoSQL", "Proprietary Firestore lock-in & relational pain", 86, @DrillDownCompetitor("Firebase", "firebase.google.com", "nosql_lockin")),
  CompetitorRow("Neon.tech", "neon.tech", "$19–$69/mo", "Serverless Scale-to-Zero Postgres", "Narrower built-in Storage/Edge Functions suite", 82, @DrillDownCompetitor("Neon.tech", "neon.tech", "serverless_storage")),
  CompetitorRow("PlanetScale", "planetscale.com", "$39+/mo", "Vitess Horizontal Sharding", "Removed free hobby tier — alienated indie funnel", 68, @DrillDownCompetitor("PlanetScale", "planetscale.com", "pricing_gap")),
  CompetitorRow("Convex.dev", "convex.dev", "$0–$25/dev", "End-to-End TypeScript Reactive DB", "Non-SQL custom query paradigm for legacy teams", 74, @DrillDownCompetitor("Convex.dev", "convex.dev", "ts_reactivity"))
])
scorecard = PositioningScorecard("Infrastructure Wedge vs Legacy Cloud", [
  AxisScore("Pure SQL + pgvector Compatibility", 98, 66),
  AxisScore("Time-to-First-Prototype (<90s)", 95, 61),
  AxisScore("Database Branching per PR", 90, 52),
  AxisScore("Multi-Region Active-Active Write", 74, 86)
])
simulator = RevenueSimulator("BaaS Funnel & ARPU Simulator", $seatPrice, $monthlySignups, $conversionPct, $churnPct, $cacUsd)
playbook = StrategicPlaybook("1-Click Infrastructure GTM Pivots", [
  PlayCard("Aggressive PLG Undercut ($15/mo)", "+50% Indie Funnel", "Introduce a $15 Starter Production tier bridging hobbyists before $25 Pro.", @ExecuteStrategy("plg_undercut", "Launch $15 Indie Production bridge")),
  PlayCard("AI Vector + Agent Sandbox ($39/mo)", "+68% ARPU Lift", "Bundle ephemeral PR database branches + dedicated pgvector HNSW index memory.", @ExecuteStrategy("ai_copilot_tier", "Bundle AI Agent Branching at $39/mo")),
  PlayCard("HIPAA / SOC2 Enterprise ($149/mo)", "1.1% Churn Floor", "Capture series-B SaaS migrating off RDS with 1-click HIPAA BAA compliance.", @ExecuteStrategy("enterprise_upmarket", "Activate $149/mo HIPAA Compliance tier")),
  PlayCard("OSS Template Viral Loop ($25/mo)", "CAC -$45 Drop", "Ship 1-click Next.js + OpenUI starter kits to drive organic GitHub signups.", @ExecuteStrategy("opencore_loop", "Scale OSS starter viral loop"))
])`,
  },
  {
    id: "cal_scheduling",
    label: "Cal.com · Scheduling Infra",
    domain: "cal.com",
    badge: "Open-Source SaaS",
    code: `$seatPrice = 15
$monthlySignups = 3100
$conversionPct = 7.8
$churnPct = 2.9
$cacUsd = 95

signals = Query("market_signals", { target: "cal.com" })

root = RadarBoard("Scheduling & Routing Infrastructure War-Room", signals, [
  brief,
  kpis,
  matrix,
  scorecard,
  simulator,
  playbook
])
brief = ExecutiveBriefHeader(
  "Cal.com vs Scheduling & Lead-Routing Platforms",
  "Horizontal SaaS · Scheduling API",
  "$6.8B Appointment & Revenue Routing",
  "Strong (Viral Booking Links + White-Label API)",
  "Every external booking link is a zero-CAC billboard; embedding white-label scheduling atoms into vertical SaaS unlocks sticky platform ARR.",
  null
)
kpis = KpiStrip([
  KpiMetric("Projected 12M ARR", @ProjectArr($seatPrice, $monthlySignups, $conversionPct, $churnPct), "$", "Team + Platform Seats", "emerald"),
  KpiMetric("SaaS LTV : CAC", @ComputeLtvCac($seatPrice, $churnPct, $cacUsd), "x", "Viral Link K-Factor", "indigo"),
  KpiMetric("Team Seat Price", $seatPrice, "$/mo", "vs $16–$20 Calendly", "amber"),
  KpiMetric("Monthly Retention", 100 - $churnPct, "%", "Workflow Embedded", "emerald")
])
matrix = CompetitorMatrix("Scheduling & Routing Competitor Matrix", "Click any competitor row to inspect teardown & counter-play", [
  CompetitorRow("Calendly", "calendly.com", "$10–$20/seat", "Brand Ubiquity & Simple UX", "Closed ecosystem & rigid white-label API", 89, @DrillDownCompetitor("Calendly", "calendly.com", "whitelabel_gap")),
  CompetitorRow("Chili Piper", "chilipiper.com", "$30–$45/seat + fee", "Inbound Salesforce Lead Routing", "Steep platform fee prices out SMBs", 76, @DrillDownCompetitor("Chili Piper", "chilipiper.com", "smb_pricing")),
  CompetitorRow("SavvyCal", "savvycal.com", "$12–$20/seat", "Recipient-First Overlay UX", "Smaller native marketplace & enterprise routing", 58, @DrillDownCompetitor("SavvyCal", "savvycal.com", "enterprise_routing")),
  CompetitorRow("Cron / Notion Cal", "notion.so", "$0 Bundled", "Consumer & Workspace Calendar", "Lacks round-robin SDR routing & HIPAA forms", 72, @DrillDownCompetitor("Notion Calendar", "notion.so", "b2b_routing"))
])
scorecard = PositioningScorecard("Platform Wedge vs Legacy Scheduling", [
  AxisScore("White-Label Embed SDK", 97, 44),
  AxisScore("Viral Booking-Link K-Factor", 92, 85),
  AxisScore("AI Voice / Agent Booking API", 91, 39),
  AxisScore("CRM Round-Robin Lead Routing", 84, 79)
])
simulator = RevenueSimulator("ViralPLG + Seat Expansion Simulator", $seatPrice, $monthlySignups, $conversionPct, $churnPct, $cacUsd)
playbook = StrategicPlaybook("1-Click Growth & Monetization Pivots", [
  PlayCard("Free Individual + $12 Team Wedge", "+46% Viral Signups", "Make 100% of individual workflows free to maximize 'Powered by' link impressions.", @ExecuteStrategy("plg_undercut", "Maximize viral K-factor at $12/seat")),
  PlayCard("AI Receptionist Routing ($29/seat)", "+75% NRR", "Add instant AI qualification + SMS rescheduling before booking high-ticket sales reps.", @ExecuteStrategy("ai_copilot_tier", "Launch $29/seat AI SDR Router")),
  PlayCard("White-Label Platform API ($99/mo)", "0.9% Churn Floor", "Sell headless scheduling infrastructure to telehealth & marketplace startups.", @ExecuteStrategy("enterprise_upmarket", "Pivot to $99/mo White-Label Platform")),
  PlayCard("App Store Ecosystem Loop ($16/seat)", "CAC -$35 Drop", "Publish Stripe, HubSpot & Linear native integrations for organic discovery.", @ExecuteStrategy("opencore_loop", "Accelerate marketplace CAC loop"))
])`,
  },
];

export const STRATEGY_PATCHES: Record<string, string> = {
  plg_undercut: `$seatPrice = 12
$monthlySignups = 3800
$conversionPct = 11.5
$churnPct = 2.6
$cacUsd = 95`,

  ai_copilot_tier: `$seatPrice = 29
$conversionPct = 9.2
$churnPct = 1.8
$cacUsd = 130`,

  enterprise_upmarket: `$seatPrice = 69
$monthlySignups = 1450
$conversionPct = 6.5
$churnPct = 1.1
$cacUsd = 240`,

  opencore_loop: `$seatPrice = 19
$monthlySignups = 4600
$conversionPct = 8.8
$churnPct = 2.0
$cacUsd = 75`,
};

/** Build a dedicated Zero-Chat Competitor Teardown OpenUI screen when user clicks any competitor row! */
export function buildCompetitorTeardownProgram(competitorName: string, domain: string): string {
  return `signals = Query("market_signals", { target: "${domain}" })

root = RadarBoard("Competitor Deep-Dive Teardown: ${competitorName}", signals, [
  brief,
  kpis,
  pillars
])
brief = ExecutiveBriefHeader(
  "${competitorName} (${domain}) — Exploitable Wedge & Counter-Positioning",
  "Deep-Dive Competitive Teardown",
  "Live Monid + DNS Enriched",
  "Vulnerable to Speed + AI Native UX",
  "Direct head-to-head feature parity is a trap. Win deals against ${competitorName} by attacking setup complexity, seat-tax inflation, and lack of native OpenUI/MCP agent workflows.",
  @BackToOverview()
)
kpis = KpiStrip([
  KpiMetric("Target Switching Time", "< 8", " min", "1-Click Importer from ${competitorName}", "emerald"),
  KpiMetric("TCO Price Advantage", "34", "%", "Lower 24-Month Seat + Add-on Spend", "indigo"),
  KpiMetric("Buyer Churn Trigger", "Renewal", " Shock", "Forced tier upgrades at 25+ seats", "rose"),
  KpiMetric("Win-Rate Wedge", "68", "%", "In 10–150 Employee AI-First Teams", "amber")
])
pillars = TeardownGrid([
  TeardownPillar("1. Pricing & Packaging Vulnerability", "High Seat Tax", [
    "${competitorName} gates critical automation, SSO, or analytics behind steep upper-tier jumps.",
    "Buyers report frustration paying full seat fees for occasional collaborators and external stakeholders.",
    "Counter-Play: Offer unlimited free read/comment seats + transparent usage-aligned Pro pricing."
  ]),
  TeardownPillar("2. Product & UX Friction", "Legacy Workflow Debt", [
    "Multi-step modal configuration and slow page transitions hurt daily active adoption.",
    "AI features feel bolted on as a sidebar text chatbot rather than adaptive native OpenUI screens.",
    "Counter-Play: Ship instant <50ms keyboard-first workflows and zero-chat generative action views."
  ]),
  TeardownPillar("3. SEO & Distribution Wedge", "High-Intent Comparison Pages", [
    "Capture bottom-of-funnel '${competitorName} alternative' and '${competitorName} pricing calculator' search intent.",
    "Ship a 1-click live migration script that imports existing projects/schemas from ${domain} in under 3 minutes.",
    "Counter-Play: Embed an interactive ROI savings calculator directly on landing pages."
  ]),
  TeardownPillar("4. 30-Day Outbound Battlecard", "Immediate Execution", [
    "Target teams hiring for roles mentioning ${competitorName} alongside AI/TypeScript stack keywords.",
    "Lead discovery calls with live side-by-side workflow latency comparison rather than slide decks.",
    "Offer contract buyout credit (up to 3 months free) for annual switches."
  ])
])`;
}

/** Synthesize a custom OpenUI War-Room Board for any user-typed domain or SaaS idea! */
export function buildCustomTargetProgram(rawTarget: string): string {
  const clean = rawTarget.trim() || "vercel.com";
  const isDomain = clean.includes(".") && !clean.includes(" ");
  const domain = isDomain ? clean.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase() : `${clean.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 14) || "venture"}.ai`;
  const titleLabel = isDomain ? clean : clean.slice(0, 46);

  return `$seatPrice = 29
$monthlySignups = 2600
$conversionPct = 7.5
$churnPct = 2.4
$cacUsd = 125

signals = Query("market_signals", { target: "${domain}" })

root = RadarBoard("Custom Intelligence Brief: ${titleLabel.replace(/"/g, "")}", signals, [
  brief,
  kpis,
  matrix,
  scorecard,
  simulator,
  playbook
])
brief = ExecutiveBriefHeader(
  "${titleLabel.replace(/"/g, "")} — Strategic Market & Pricing War-Room",
  "Live Custom Intelligence Dossier",
  "$18.2B Addressable Segment",
  "Strong AI-Native Wedge",
  "Market incumbents rely on static dashboards and manual seat-heavy workflows; an adaptive Zero-Chat OpenUI interface + automated data enrichment creates an immediate 10x UX wedge.",
  null
)
kpis = KpiStrip([
  KpiMetric("Projected 12M ARR", @ProjectArr($seatPrice, $monthlySignups, $conversionPct, $churnPct), "$", "Live Unit-Economics", "emerald"),
  KpiMetric("SaaS LTV : CAC", @ComputeLtvCac($seatPrice, $churnPct, $cacUsd), "x", "Healthy Growth Efficiency", "indigo"),
  KpiMetric("Target Pro ARPU", $seatPrice, "$/mo", "Optimal PLG Entry Point", "amber"),
  KpiMetric("Monthly Retention", 100 - $churnPct, "%", "Projected Cohort Stickiness", "emerald")
])
matrix = CompetitorMatrix("Segment Competitor & Alternative Matrix", "Click any row to open a zero-chat teardown battlecard", [
  CompetitorRow("Incumbent Leader", "${domain}", "$39–$99/seat", "Legacy Enterprise Footprint", "Slow onboarding & bolted-on chat AI", 85, @DrillDownCompetitor("Incumbent Leader (${domain})", "${domain}", "incumbent_wedge")),
  CompetitorRow("Mid-Market SaaS", "g2-leader.io", "$24–$49/seat", "Broad Feature Checklist", "Complex admin setup & rigid pricing tiers", 73, @DrillDownCompetitor("Mid-Market Challenger", "g2-leader.io", "midmarket_gap")),
  CompetitorRow("Horizontal Bundler", "notion.so", "$10–$18/seat", "All-in-One Docs & Tables", "Lacks deep vertical domain automation", 66, @DrillDownCompetitor("Horizontal Bundler", "notion.so", "vertical_depth")),
  CompetitorRow("Open-Source Alt", "github.com", "$0 Self-Hosted", "Developer Customization", "High DevOps maintenance burden for teams", 61, @DrillDownCompetitor("Open-Source Alternative", "github.com", "managed_cloud"))
])
scorecard = PositioningScorecard("Recommended Wedge vs Segment Average", [
  AxisScore("Time-to-Value (<2 min Setup)", 95, 51),
  AxisScore("Adaptive OpenUI Action Screens", 96, 44),
  AxisScore("Transparent PLG Pricing", 90, 58),
  AxisScore("Automated Monid Data Enrichment", 93, 47)
])
simulator = RevenueSimulator("Interactive SaaS ARR & Payback Modeler", $seatPrice, $monthlySignups, $conversionPct, $churnPct, $cacUsd)
playbook = StrategicPlaybook("1-Click Strategic Pricing Pivots (mergeStatements)", [
  PlayCard("PLG Land-and-Expand ($15/seat)", "+48% Top-of-Funnel", "Lower friction for 5–25 person teams with instant self-serve onboarding.", @ExecuteStrategy("plg_undercut", "Pivot to $15/seat PLG Land-and-Expand")),
  PlayCard("AI Agent Automation Tier ($39/seat)", "+74% Net Dollar Retention", "Monetize autonomous background workflows rather than passive seats.", @ExecuteStrategy("ai_copilot_tier", "Activate $39/seat AI Automation tier")),
  PlayCard("Enterprise Compliance Suite ($79/seat)", "1.1% Churn Floor", "Unlock SOC2, SSO, and dedicated SLA for mid-market procurement.", @ExecuteStrategy("enterprise_upmarket", "Move upmarket to $79/seat Enterprise")),
  PlayCard("Viral Benchmark Grader ($19/seat)", "CAC -$50 Drop", "Ship a free public grader tool that converts visitors without paid ads.", @ExecuteStrategy("opencore_loop", "Launch viral grader CAC loop"))
])`;
}

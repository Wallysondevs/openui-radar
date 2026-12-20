import {
  createLibrary,
  defineAction,
  defineComponent,
  defineFunction,
  reactive,
  tagSchemaId,
  useIsStreaming,
  useStateField,
  useTriggerAction,
} from "@openuidev/react-lang";
import { useEffect, useState } from "react";
import { z } from "zod/v4";
import { monidGateway, type MonidStepLog } from "../services/monidProvider";

const actionExpr = z.any();
tagSchemaId(actionExpr, "ActionExpression");

// ─── Custom OpenUI Actions (Zero-Chat Drill-Down & Live Strategy Pivots) ───

export const DrillDownCompetitorAction = defineAction({
  name: "DrillDownCompetitor",
  description: "Opens a deep-dive competitive teardown screen for a specific competitor without typing chat",
  params: z.object({
    competitorName: z.string(),
    domain: z.string(),
    focusAngle: z.string().default("pricing_and_moat"),
  }),
});

export const ExecuteStrategyAction = defineAction({
  name: "ExecuteStrategy",
  description: "Applies a live GTM pricing or positioning strategy pivot onto the financial model via mergeStatements()",
  params: z.object({
    strategyId: z.string(),
    summary: z.string(),
  }),
});

export const BackToOverviewAction = defineAction({
  name: "BackToOverview",
  description: "Returns from a competitor teardown view back to the main market overview war-room",
  params: z.object({}),
});

// ─── Custom OpenUI Functions (Real-Time SaaS Unit Economics Math) ───

export const ProjectArrFn = defineFunction({
  name: "ProjectArr",
  description: "Calculates 12-month projected ARR in USD from seat price, monthly signups, paid conversion %, and monthly churn %",
  params: z.object({
    seatPrice: z.number(),
    monthlySignups: z.number(),
    conversionPct: z.number(),
    churnPct: z.number(),
  }),
  fn: ({ seatPrice, monthlySignups, conversionPct, churnPct }) => {
    const newPaidPerMo = monthlySignups * (conversionPct / 100);
    const retention = Math.max(0.5, 1 - churnPct / 100);
    let activeCustomers = 0;
    for (let m = 0; m < 12; m++) {
      activeCustomers = activeCustomers * retention + newPaidPerMo;
    }
    return Math.round(activeCustomers * seatPrice * 12);
  },
});

export const ComputeLtvCacFn = defineFunction({
  name: "ComputeLtvCac",
  description: "Computes SaaS LTV:CAC ratio (rounded to 1 decimal) given seat price, monthly churn %, and CAC USD",
  params: z.object({
    seatPrice: z.number(),
    churnPct: z.number(),
    cacUsd: z.number(),
  }),
  fn: ({ seatPrice, churnPct, cacUsd }) => {
    const grossMargin = 0.82;
    const churnRate = Math.max(0.008, churnPct / 100);
    const ltv = (seatPrice * grossMargin) / churnRate;
    const ratio = ltv / Math.max(10, cacUsd);
    return Number(ratio.toFixed(1));
  },
});

// ─── 1. ExecutiveBriefHeader + Live Monid Router Telemetry ───

export const ExecutiveBriefHeader = defineComponent({
  name: "ExecutiveBriefHeader",
  description: "Executive target header showing market category, moat score, TAM estimate, and live Monid tool routing trace",
  props: z.object({
    targetName: z.string(),
    category: z.string(),
    tamEstimate: z.string(),
    moatVerdict: z.string(),
    summaryThesis: z.string(),
    backAction: actionExpr.optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const [logs, setLogs] = useState<MonidStepLog[]>(() => monidGateway.getLogs());

    useEffect(() => monidGateway.subscribe(setLogs), []);

    return (
      <section className="exec-card span-12 brief-header-card">
        <div className="brief-top-row">
          <div>
            <div className="eyebrow-row">
              <span className="pill-badge indigo">{props.category}</span>
              <span className="pill-badge emerald">TAM: {props.tamEstimate}</span>
              <span className="pill-badge violet">MOAT: {props.moatVerdict}</span>
            </div>
            <h2 className="exec-target-title">{props.targetName}</h2>
            <p className="exec-thesis">{props.summaryThesis}</p>
          </div>

          {props.backAction !== undefined && (
            <button
              type="button"
              className="exec-btn secondary"
              onClick={() => void trigger("Back to Market Overview", undefined, props.backAction)}
            >
              ← Back to Overview
            </button>
          )}
        </div>

        <div className="monid-trace-strip" aria-label="Monid Tool Gateway Trace">
          <span className="trace-title">MONID TOOL LAYER:</span>
          {logs.slice(0, 3).map((lg) => (
            <div key={lg.id} className={`trace-chip status-${lg.status.toLowerCase()}`} title={lg.note}>
              <span className="trace-stage">{lg.stage.toUpperCase()}</span>
              <span className="trace-ep">{lg.endpoint}</span>
              <span className="trace-meta">
                {lg.priceUsd} · {lg.latencyMs}ms
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  },
});

// ─── 2. KpiStrip & KpiMetric ───

export const KpiMetric = defineComponent({
  name: "KpiMetric",
  description: "Single executive KPI metric card with formatted value, delta badge, and tone",
  props: z.object({
    label: z.string(),
    value: z.union([z.string(), z.number()]),
    unit: z.string().optional(),
    delta: z.string().optional(),
    tone: z.enum(["emerald", "indigo", "amber", "rose"]).default("emerald"),
  }),
  component: ({ props }) => {
    const formatted =
      typeof props.value === "number"
        ? props.unit === "$"
          ? `$${props.value.toLocaleString("en-US")}`
          : `${props.value.toLocaleString("en-US")}${props.unit || ""}`
        : `${props.value}${props.unit && !String(props.value).includes(props.unit) ? props.unit : ""}`;

    return (
      <div className={`kpi-tile tone-${props.tone}`}>
        <div className="kpi-label">{props.label}</div>
        <div className="kpi-value">{formatted}</div>
        {props.delta && <div className="kpi-delta">{props.delta}</div>}
      </div>
    );
  },
});

export const KpiStrip = defineComponent({
  name: "KpiStrip",
  description: "4-column executive KPI metric strip",
  props: z.object({
    metrics: z.array(KpiMetric.ref),
  }),
  component: ({ props, renderNode }) => (
    <div className="kpi-strip-grid span-12">{renderNode(props.metrics)}</div>
  ),
});

// ─── 3. CompetitorMatrix (Clickable Rows -> Zero-Chat Drill-Down!) ───

export const CompetitorRow = defineComponent({
  name: "CompetitorRow",
  description: "Interactive competitor row inside CompetitorMatrix; clicking drills down into a full teardown screen",
  props: z.object({
    name: z.string(),
    domain: z.string(),
    entryPrice: z.string(),
    primaryWedge: z.string(),
    weakness: z.string(),
    threatScore: z.number(),
    drillAction: actionExpr.optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    return (
      <tr
        className="comp-row"
        onClick={() => {
          if (props.drillAction !== undefined) {
            void trigger(`Inspect ${props.name}`, undefined, props.drillAction);
          }
        }}
      >
        <td>
          <div className="comp-name-cell">
            <strong>{props.name}</strong>
            <span>{props.domain}</span>
          </div>
        </td>
        <td>
          <span className="price-tag">{props.entryPrice}</span>
        </td>
        <td>{props.primaryWedge}</td>
        <td className="weakness-cell">{props.weakness}</td>
        <td>
          <div className="threat-meter">
            <div className="threat-bar">
              <div
                className="threat-fill"
                style={{
                  width: `${Math.max(10, Math.min(100, props.threatScore))}%`,
                  background: props.threatScore >= 80 ? "#f43f5e" : props.threatScore >= 65 ? "#f59e0b" : "#10b981",
                }}
              />
            </div>
            <span>{props.threatScore}/100</span>
          </div>
        </td>
        <td className="inspect-cta-cell">
          <button
            type="button"
            className="row-drill-btn"
            onClick={(e) => {
              e.stopPropagation();
              if (props.drillAction !== undefined) {
                void trigger(`Inspect ${props.name}`, undefined, props.drillAction);
              }
            }}
          >
            Teardown →
          </button>
        </td>
      </tr>
    );
  },
});

export const CompetitorMatrix = defineComponent({
  name: "CompetitorMatrix",
  description: "Interactive competitor comparison matrix where clicking any competitor opens a dedicated teardown view",
  props: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    rows: z.array(CompetitorRow.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="exec-card span-7">
      <header className="card-hdr">
        <div>
          <h3 className="card-title">{props.title}</h3>
          {props.subtitle && <p className="card-sub">{props.subtitle}</p>}
        </div>
        <span className="hint-badge">CLICK ANY ROW FOR TEARDOWN</span>
      </header>
      <div className="table-scroll">
        <table className="exec-table">
          <thead>
            <tr>
              <th>Competitor</th>
              <th>Pricing</th>
              <th>Core Wedge</th>
              <th>Exploitable Gap</th>
              <th>Threat</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>{renderNode(props.rows)}</tbody>
        </table>
      </div>
    </section>
  ),
});

// ─── 4. PositioningScorecard (Visual Multi-Axis Benchmark Bars) ───

export const AxisScore = defineComponent({
  name: "AxisScore",
  description: "Single benchmark dimension comparing Your Wedge vs Incumbent Average (0..100)",
  props: z.object({
    dimension: z.string(),
    ourScore: z.number(),
    incumbentScore: z.number(),
  }),
  component: ({ props }) => (
    <div className="axis-row">
      <div className="axis-labels">
        <span className="axis-name">{props.dimension}</span>
        <span className="axis-nums">
          <strong style={{ color: "#10b981" }}>Us {props.ourScore}</strong> · Avg {props.incumbentScore}
        </span>
      </div>
      <div className="dual-bar-track">
        <div
          className="bar-incumbent"
          style={{ width: `${Math.max(5, Math.min(100, props.incumbentScore))}%` }}
        />
        <div
          className="bar-ours"
          style={{ width: `${Math.max(5, Math.min(100, props.ourScore))}%` }}
        />
      </div>
    </div>
  ),
});

export const PositioningScorecard = defineComponent({
  name: "PositioningScorecard",
  description: "Multi-axis competitive differentiation chart comparing our product wedge against market incumbents",
  props: z.object({
    title: z.string(),
    axes: z.array(AxisScore.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="exec-card span-5">
      <header className="card-hdr">
        <div>
          <h3 className="card-title">{props.title}</h3>
          <p className="card-sub">Emerald = Recommended Wedge · Slate = Incumbent Avg</p>
        </div>
      </header>
      <div className="axes-stack">{renderNode(props.axes)}</div>
    </section>
  ),
});

// ─── 5. RevenueSimulator (Two-Way Reactive $state Financial Modeler + 12-Month Curve!) ───

export const RevenueSimulator = defineComponent({
  name: "RevenueSimulator",
  description: "Interactive SaaS pricing & unit-economics simulator bound two-way to $seatPrice, $signups, $convPct, $churnPct, and $cacUsd",
  props: z.object({
    title: z.string(),
    seatPrice: reactive(z.number()),
    monthlySignups: reactive(z.number()),
    conversionPct: reactive(z.number()),
    churnPct: reactive(z.number()),
    cacUsd: reactive(z.number()),
  }),
  component: ({ props }) => {
    const priceF = useStateField("seatPrice", props.seatPrice);
    const signupsF = useStateField("monthlySignups", props.monthlySignups);
    const convF = useStateField("conversionPct", props.conversionPct);
    const churnF = useStateField("churnPct", props.churnPct);
    const cacF = useStateField("cacUsd", props.cacUsd);

    const price = Number(priceF.value ?? 29);
    const signups = Number(signupsF.value ?? 1800);
    const conv = Number(convF.value ?? 6.5);
    const churn = Number(churnF.value ?? 3.2);
    const cac = Number(cacF.value ?? 145);

    // Compute 12-month MRR trajectory for live SVG area chart
    const monthlyMrr: number[] = [];
    let active = 0;
    const newPaid = signups * (conv / 100);
    const retention = Math.max(0.5, 1 - churn / 100);
    for (let m = 1; m <= 12; m++) {
      active = active * retention + newPaid;
      monthlyMrr.push(Math.round(active * price));
    }

    const maxMrr = Math.max(1000, ...monthlyMrr);
    const W = 380;
    const H = 128;
    const pts = monthlyMrr.map((val, idx) => {
      const x = (idx / 11) * (W - 24) + 12;
      const y = H - 18 - (val / maxMrr) * (H - 34);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const linePath = `M ${pts.join(" L ")}`;
    const areaPath = `${linePath} L ${W - 12},${H - 18} L 12,${H - 18} Z`;

    const paybackMonths = ((cac / Math.max(1, price * 0.82))).toFixed(1);

    const sliders = [
      {
        label: "Monthly Price / Seat",
        valStr: `$${price}`,
        val: price,
        min: 9,
        max: 249,
        step: 1,
        set: (v: number) => priceF.setValue(v),
      },
      {
        label: "Monthly Top-of-Funnel Signups",
        valStr: signups.toLocaleString("en-US"),
        val: signups,
        min: 200,
        max: 10000,
        step: 100,
        set: (v: number) => signupsF.setValue(v),
      },
      {
        label: "Free → Paid Conversion",
        valStr: `${conv.toFixed(1)}%`,
        val: conv,
        min: 1.0,
        max: 22.0,
        step: 0.5,
        set: (v: number) => convF.setValue(v),
      },
      {
        label: "Monthly Logo Churn",
        valStr: `${churn.toFixed(1)}%`,
        val: churn,
        min: 0.8,
        max: 12.0,
        step: 0.2,
        set: (v: number) => churnF.setValue(v),
      },
      {
        label: "Blended CAC (USD)",
        valStr: `$${cac}`,
        val: cac,
        min: 25,
        max: 650,
        step: 5,
        set: (v: number) => cacF.setValue(v),
      },
    ];

    return (
      <section className="exec-card span-6">
        <header className="card-hdr">
          <div>
            <h3 className="card-title">{props.title}</h3>
            <p className="card-sub">Two-Way Reactive $state · Drag Sliders to Model 12M ARR</p>
          </div>
          <span className="pill-badge emerald">Payback: {paybackMonths} mo</span>
        </header>

        <div className="sim-layout">
          <div className="sim-sliders">
            {sliders.map((s) => (
              <label key={s.label} className="sim-slider-row">
                <div className="sim-slider-top">
                  <span>{s.label}</span>
                  <strong>{s.valStr}</strong>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                />
              </label>
            ))}
          </div>

          <div className="sim-chart-box">
            <div className="chart-caption">
              <span>12-Month Net MRR Trajectory</span>
              <strong>M12: ${monthlyMrr[11].toLocaleString("en-US")}/mo</strong>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="mrr-svg">
              <defs>
                <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.38} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#mrrGrad)" />
              <path d={linePath} fill="none" stroke="#10b981" strokeWidth={2.6} />
              {monthlyMrr.map((val, idx) => {
                const x = (idx / 11) * (W - 24) + 12;
                const y = H - 18 - (val / maxMrr) * (H - 34);
                return <circle key={idx} cx={x} cy={y} r={2.8} fill="#34d399" />;
              })}
            </svg>
          </div>
        </div>
      </section>
    );
  },
});

// ─── 6. StrategicPlaybook & PlayCard (1-Click Zero-Chat Strategy Pivots) ───

export const PlayCard = defineComponent({
  name: "PlayCard",
  description: "Actionable GTM or pricing pivot card that mutates the live board via @ExecuteStrategy or drills down",
  props: z.object({
    title: z.string(),
    impactBadge: z.string(),
    rationale: z.string(),
    action: actionExpr,
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    return (
      <button
        type="button"
        className="strategy-play-card"
        onClick={() => void trigger(props.title, undefined, props.action)}
      >
        <div className="play-card-top">
          <strong>{props.title}</strong>
          <span className="impact-pill">{props.impactBadge}</span>
        </div>
        <p className="play-rationale">{props.rationale}</p>
        <span className="play-cta">Apply Live Strategy Patch →</span>
      </button>
    );
  },
});

export const StrategicPlaybook = defineComponent({
  name: "StrategicPlaybook",
  description: "Grid of clickable GTM and pricing strategy plays that update the live model via mergeStatements()",
  props: z.object({
    title: z.string(),
    plays: z.array(PlayCard.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="exec-card span-6">
      <header className="card-hdr">
        <div>
          <h3 className="card-title">{props.title}</h3>
          <p className="card-sub">Zero-Chat Decisions · Click to Morph Pricing &amp; GTM Model</p>
        </div>
      </header>
      <div className="plays-grid">{renderNode(props.plays)}</div>
    </section>
  ),
});

// ─── 7. TeardownDeepDive (Dedicated Competitor Drill-Down Screen Component!) ───

export const TeardownPillar = defineComponent({
  name: "TeardownPillar",
  description: "Detailed teardown analysis card for Pricing, SEO/Distribution, Product Wedge, or Counter-Attack Play",
  props: z.object({
    heading: z.string(),
    verdict: z.string(),
    bullets: z.array(z.string()),
  }),
  component: ({ props }) => (
    <div className="teardown-pillar">
      <div className="pillar-top">
        <h4>{props.heading}</h4>
        <span className="pill-badge indigo">{props.verdict}</span>
      </div>
      <ul>
        {props.bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    </div>
  ),
});

export const TeardownGrid = defineComponent({
  name: "TeardownGrid",
  description: "4-pillar deep-dive competitor teardown view",
  props: z.object({
    pillars: z.array(TeardownPillar.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="exec-card span-12">
      <div className="teardown-pillars-grid">{renderNode(props.pillars)}</div>
    </section>
  ),
});

// ─── 8. Root RadarBoard ───

export const RadarBoard = defineComponent({
  name: "RadarBoard",
  description: "Root executive competitive intelligence and SaaS pricing war-room board",
  props: z.object({
    viewMode: z.string(),
    signalData: z.any().optional(),
    sections: z.array(
      z.union([
        ExecutiveBriefHeader.ref,
        KpiStrip.ref,
        CompetitorMatrix.ref,
        PositioningScorecard.ref,
        RevenueSimulator.ref,
        StrategicPlaybook.ref,
        TeardownGrid.ref,
      ]),
    ),
  }),
  component: ({ props, renderNode }) => {
    const isStreaming = useIsStreaming();
    const dnsOk = Boolean(props.signalData?.dnsVerified);
    const edgeIp = props.signalData?.edgeIp as string | undefined;

    return (
      <div className="radar-board-wrap">
        <div className="board-status-bar">
          <div className="status-left">
            <span className={`live-indicator ${isStreaming ? "streaming" : "ready"}`} />
            <span>
              {isStreaming
                ? "STREAMING EXECUTIVE INTERFACE..."
                : `VIEW: ${props.viewMode.toUpperCase()}`}
            </span>
            {dnsOk && edgeIp && (
              <span className="dns-verified-chip">✓ Live Domain Resolved ({edgeIp})</span>
            )}
          </div>
          <span className="openui-engine-label">OpenUI Lang 1.0 · Zero-Chat Adaptive Screen</span>
        </div>
        <div className="board-grid-12">{renderNode(props.sections)}</div>
      </div>
    );
  },
});

export const radarLibrary = createLibrary({
  root: "RadarBoard",
  components: [
    RadarBoard,
    ExecutiveBriefHeader,
    KpiStrip,
    KpiMetric,
    CompetitorMatrix,
    CompetitorRow,
    PositioningScorecard,
    AxisScore,
    RevenueSimulator,
    StrategicPlaybook,
    PlayCard,
    TeardownGrid,
    TeardownPillar,
  ],
  actions: [DrillDownCompetitorAction, ExecuteStrategyAction, BackToOverviewAction],
  functions: [ProjectArrFn, ComputeLtvCacFn],
});

export function buildRadarSystemPrompt(): string {
  return radarLibrary.prompt({
    bindings: true,
    editMode: true,
    additionalRules: [
      "You are OpenUI Radar, a Zero-Chat Competitive Intelligence & SaaS Pricing Strategist.",
      "NEVER output prose or markdown outside OpenUI Lang 1.0.",
      "Declare reactive unit-economics state at the top ($seatPrice, $monthlySignups, $conversionPct, $churnPct, $cacUsd) and compute live ARR & LTV:CAC using @ProjectArr(...) and @ComputeLtvCac(...).",
      "Always call signals = Query(\"market_signals\", { target: \"...\" }) and pass signals into RadarBoard.",
      "Every CompetitorRow MUST wire @DrillDownCompetitor(name, domain, \"pricing_and_moat\") so users navigate by clicking rows rather than chatting.",
    ],
  });
}

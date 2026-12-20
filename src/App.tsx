import { mergeStatements, Renderer, type LibraryActionEvent } from "@openuidev/react-lang";
import React, { useCallback, useMemo, useRef, useState } from "react";
import "./App.css";
import { buildRadarSystemPrompt, radarLibrary } from "./library/radarLibrary";
import {
  buildCompetitorTeardownProgram,
  buildCustomTargetProgram,
  RADAR_DOSSIERS,
  STRATEGY_PATCHES,
} from "./presets/radarDossiers";
import { monidGateway } from "./services/monidProvider";

interface ApiSettings {
  monidKey: string;
  llmEndpoint: string;
  llmKey: string;
  llmModel: string;
}

export function App() {
  const [activeDossierId, setActiveDossierId] = useState<string>("linear_pm");
  const [responseCode, setResponseCode] = useState<string>(RADAR_DOSSIERS[0].code);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [targetInput, setTargetInput] = useState<string>("");
  const [showCodeDrawer, setShowCodeDrawer] = useState<boolean>(false);
  const [showApiModal, setShowApiModal] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    monidKey: "",
    llmEndpoint: "https://api.studio.nebius.com/v1",
    llmKey: "",
    llmModel: "meta-llama/Llama-3.3-70B-Instruct",
  });

  const streamTimerRef = useRef<number | null>(null);
  const fullOverviewRef = useRef<string>(RADAR_DOSSIERS[0].code);
  const currentProgramRef = useRef<string>(RADAR_DOSSIERS[0].code);

  const toolProvider = useMemo(() => monidGateway.createOpenUIToolProvider(), []);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }, []);

  const clearTimer = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  };

  const streamProgram = useCallback(
    (program: string, saveAsOverview: boolean, label?: string) => {
      clearTimer();
      currentProgramRef.current = program;
      if (saveAsOverview) {
        fullOverviewRef.current = program;
      }
      setIsStreaming(true);
      if (label) flashToast(`⚡ ${label}`);

      const rootPos = program.indexOf("root =");
      let cursor = rootPos > 0 ? Math.min(program.length, rootPos + 72) : Math.min(program.length, 90);
      setResponseCode(program.slice(0, cursor));

      streamTimerRef.current = window.setInterval(() => {
        cursor = Math.min(program.length, cursor + 48);
        setResponseCode(program.slice(0, cursor));
        if (cursor >= program.length) {
          clearTimer();
          setIsStreaming(false);
        }
      }, 28);
    },
    [flashToast],
  );

  const streamStrategyPatch = useCallback(
    (patchCode: string, summary: string) => {
      clearTimer();
      const base = currentProgramRef.current || responseCode;
      setIsStreaming(true);
      flashToast(`📈 mergeStatements() → ${summary}`);

      let cursor = 0;
      streamTimerRef.current = window.setInterval(() => {
        cursor = Math.min(patchCode.length, cursor + 22);
        const merged = mergeStatements(base, patchCode.slice(0, cursor));
        setResponseCode(merged);
        if (cursor >= patchCode.length) {
          currentProgramRef.current = merged;
          fullOverviewRef.current = merged;
          clearTimer();
          setIsStreaming(false);
        }
      }, 26);
    },
    [flashToast, responseCode],
  );

  const handleAnalyzeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = targetInput.trim() || "vercel.com";

    if (apiSettings.llmKey.trim()) {
      clearTimer();
      setIsStreaming(true);
      setResponseCode("");
      flashToast(`⚡ Streaming Intelligence Board from ${apiSettings.llmModel}...`);
      try {
        const res = await fetch(`${apiSettings.llmEndpoint.replace(/\/$/, "")}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiSettings.llmKey.trim()}`,
          },
          body: JSON.stringify({
            model: apiSettings.llmModel,
            stream: true,
            temperature: 0.35,
            messages: [
              { role: "system", content: buildRadarSystemPrompt() },
              { role: "user", content: `Build a complete competitive intelligence & pricing war-room for: ${query}` },
            ],
          }),
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        let buf = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";
          for (const ln of lines) {
            const trimmed = ln.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") continue;
            try {
              const parsed = JSON.parse(payload);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                acc += delta;
                const cleaned = acc.replace(/^```\w*\n?/, "").replace(/```$/, "");
                setResponseCode(cleaned);
                currentProgramRef.current = cleaned;
                fullOverviewRef.current = cleaned;
              }
            } catch {
              // ignore partial SSE line
            }
          }
        }
        setIsStreaming(false);
        setActiveDossierId("custom");
        return;
      } catch (err) {
        console.warn("LLM fallback to built-in OpenUI Strategist:", err);
      }
    }

    setActiveDossierId("custom");
    const customProgram = buildCustomTargetProgram(query);
    streamProgram(customProgram, true, `Auditing ${query}`);
  };

  const handleOpenUIAction = useCallback(
    (event: LibraryActionEvent<typeof radarLibrary>) => {
      if (event.type === "DrillDownCompetitor") {
        const teardown = buildCompetitorTeardownProgram(
          event.params.competitorName,
          event.params.domain,
        );
        streamProgram(teardown, false, `Deep-Dive Teardown: ${event.params.competitorName}`);
      } else if (event.type === "BackToOverview") {
        streamProgram(fullOverviewRef.current, false, "Restored Market Overview");
      } else if (event.type === "ExecuteStrategy") {
        const patch = STRATEGY_PATCHES[event.params.strategyId];
        if (patch) {
          streamStrategyPatch(patch, event.params.summary);
        }
      }
    },
    [streamProgram, streamStrategyPatch],
  );

  const exportMarkdownBrief = () => {
    const md = `# OpenUI Radar — Executive Intelligence & Pricing Brief\n\nGenerated via OpenUI Lang 1.0 (\`@openuidev/react-lang\`) + Monid Tool Layer\n\n\`\`\`openui\n${responseCode}\n\`\`\`\n`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `openui-radar-brief-${Date.now()}.md`;
    a.click();
    flashToast("📄 Exported Executive Strategy Brief (.md)");
  };

  return (
    <div className="radar-app-shell">
      {/* Top Zero-Chat Executive Command Header */}
      <header className="radar-topbar">
        <div className="radar-brand">
          <div className="radar-logo-mark">
            <span className="radar-pulse-ring" />
          </div>
          <div>
            <div className="radar-brand-title">
              OPENUI RADAR <span className="radar-tag">INTEL v1</span>
            </div>
            <div className="radar-brand-sub">Zero-Chat Competitive &amp; SaaS Pricing War-Room</div>
          </div>
        </div>

        <form className="radar-search-bar" onSubmit={handleAnalyzeSubmit}>
          <input
            type="text"
            className="radar-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder='Enter any SaaS domain or startup thesis (e.g. "vercel.com", "notion.so", or "AI dental clinic CRM")...'
            aria-label="Target Domain or Market Thesis"
          />
          <button type="submit" className="exec-btn primary">
            ⚡ GENERATE WAR-ROOM
          </button>
        </form>

        <div className="radar-actions">
          <button type="button" className="exec-btn" onClick={exportMarkdownBrief}>
            📄 Export Brief
          </button>
          <button
            type="button"
            className={`exec-btn ${showCodeDrawer ? "active" : ""}`}
            onClick={() => setShowCodeDrawer((v) => !v)}
          >
            {`{ } OpenUI 1.0`}
          </button>
          <button type="button" className="exec-btn monid-btn" onClick={() => setShowApiModal(true)}>
            🔑 Monid + LLM
          </button>
        </div>
      </header>

      {/* Live Intelligence Dossier Switcher */}
      <nav className="dossier-bar" aria-label="Intelligence Dossiers">
        <div className="dossier-pills">
          <span className="dossier-caption">LIVE DOSSIERS:</span>
          {RADAR_DOSSIERS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`dossier-btn ${activeDossierId === d.id ? "active" : ""}`}
              onClick={() => {
                setActiveDossierId(d.id);
                streamProgram(d.code, true, `Loaded ${d.domain} War-Room`);
              }}
            >
              <strong>{d.label}</strong>
              <span>{d.badge}</span>
            </button>
          ))}
        </div>
        <div className="zero-chat-hint">
          Click any competitor row for deep-dive teardown · Drag sliders to model 12M ARR
        </div>
      </nav>

      {toast && <div className="radar-toast">{toast}</div>}

      {/* Main Adaptive Screen + Optional Live OpenUI Source Inspector */}
      <main className={`radar-main ${showCodeDrawer ? "with-drawer" : ""}`}>
        <div className="radar-canvas">
          <Renderer
            library={radarLibrary}
            response={responseCode}
            isStreaming={isStreaming}
            toolProvider={toolProvider}
            onAction={handleOpenUIAction}
          />
        </div>

        {showCodeDrawer && (
          <aside className="radar-code-drawer">
            <div className="drawer-top">
              <span>LIVE OPENUI LANG 1.0 SOURCE (EDITABLE)</span>
              <span>@openuidev/react-lang</span>
            </div>
            <textarea
              className="radar-code-textarea"
              value={responseCode}
              spellCheck={false}
              onChange={(e) => {
                clearTimer();
                setIsStreaming(false);
                setResponseCode(e.target.value);
                currentProgramRef.current = e.target.value;
              }}
            />
          </aside>
        )}
      </main>

      {/* Monid Tool Gateway & LLM API Modal */}
      {showApiModal && (
        <div className="radar-modal-backdrop" onClick={() => setShowApiModal(false)}>
          <div className="radar-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-hdr">
              <div>
                <h3 className="card-title">Monid Tool Wallet &amp; LLM Streaming</h3>
                <p className="card-sub">
                  Connect a Monid API key (<code>monid_live_...</code>) to run live{" "}
                  <code>/v1/discover → /v1/inspect → /v1/run</code> calls, plus any OpenAI/Nebius endpoint.
                </p>
              </div>
              <button type="button" className="exec-btn" onClick={() => setShowApiModal(false)}>
                ✕
              </button>
            </div>

            <div className="modal-fields">
              <label>
                <span>Monid Wallet API Key (https://app.monid.ai/access/api-keys)</span>
                <input
                  type="password"
                  placeholder="monid_live_..."
                  value={apiSettings.monidKey}
                  onChange={(e) => {
                    const next = e.target.value;
                    setApiSettings({ ...apiSettings, monidKey: next });
                    monidGateway.setApiKey(next);
                  }}
                />
              </label>
              <label>
                <span>OpenAI / Nebius Base URL</span>
                <input
                  type="text"
                  value={apiSettings.llmEndpoint}
                  onChange={(e) => setApiSettings({ ...apiSettings, llmEndpoint: e.target.value })}
                />
              </label>
              <label>
                <span>Model Name</span>
                <input
                  type="text"
                  value={apiSettings.llmModel}
                  onChange={(e) => setApiSettings({ ...apiSettings, llmModel: e.target.value })}
                />
              </label>
              <label>
                <span>LLM API Key</span>
                <input
                  type="password"
                  placeholder="sk-..."
                  value={apiSettings.llmKey}
                  onChange={(e) => setApiSettings({ ...apiSettings, llmKey: e.target.value })}
                />
              </label>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
              <button type="button" className="exec-btn primary" onClick={() => setShowApiModal(false)}>
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

// @vitest-environment jsdom
import { mergeStatements, Renderer } from "@openuidev/react-lang";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { buildRadarSystemPrompt, radarLibrary } from "../library/radarLibrary";
import {
  buildCompetitorTeardownProgram,
  RADAR_DOSSIERS,
  STRATEGY_PATCHES,
} from "../presets/radarDossiers";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("OpenUI Radar Executive Library, Unit Economics & Zero-Chat Drill-Down", () => {
  it("generates a complete OpenUI Lang 1.0 system prompt with @DrillDownCompetitor and @ProjectArr", () => {
    const sys = buildRadarSystemPrompt();
    expect(sys).toContain("RadarBoard");
    expect(sys).toContain("CompetitorMatrix");
    expect(sys).toContain("DrillDownCompetitor");
    expect(sys).toContain("ProjectArr");
  });

  it("renders Linear War-Room dossier, resolves Query(market_signals), and computes @ProjectArr", async () => {
    const toolProvider = {
      market_signals: vi.fn(async () => ({
        target: "linear.app",
        dnsVerified: true,
        edgeIp: "76.76.21.21",
      })),
    };
    const container = document.createElement("div");
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <Renderer
          library={radarLibrary}
          response={RADAR_DOSSIERS[0].code}
          toolProvider={toolProvider}
        />,
      );
    });

    expect(container.textContent).toContain("Linear.app vs Issue & Product Operations Landscape");
    expect(container.textContent).toContain("Jira Software");
    expect(toolProvider.market_signals).toHaveBeenCalledTimes(1);

    await act(async () => root.unmount());
  });

  it("fires @DrillDownCompetitor on row click and renders the dedicated Teardown screen", async () => {
    const onAction = vi.fn();
    const container = document.createElement("div");
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <Renderer
          library={radarLibrary}
          response={RADAR_DOSSIERS[0].code}
          onAction={onAction}
          toolProvider={{ market_signals: async () => ({ dnsVerified: true }) }}
        />,
      );
    });

    const drillBtn = container.querySelector(".row-drill-btn") as HTMLButtonElement;
    expect(drillBtn).toBeTruthy();

    await act(async () => {
      drillBtn.click();
    });

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0].type).toBe("DrillDownCompetitor");
    expect(onAction.mock.calls[0][0].params.competitorName).toBe("Jira Software");

    const teardownCode = buildCompetitorTeardownProgram("Jira Software", "atlassian.com");
    await act(async () => {
      root.render(
        <Renderer
          library={radarLibrary}
          response={teardownCode}
          toolProvider={{ market_signals: async () => ({ dnsVerified: true }) }}
        />,
      );
    });
    expect(container.textContent).toContain("30-Day Outbound Battlecard");

    await act(async () => root.unmount());
  });

  it("morphs SaaS seat price and unit economics in-place via mergeStatements()", async () => {
    const container = document.createElement("div");
    const root = createRoot(container);
    const merged = mergeStatements(RADAR_DOSSIERS[0].code, STRATEGY_PATCHES.ai_copilot_tier);

    await act(async () => {
      root.render(
        <Renderer
          library={radarLibrary}
          response={merged}
          toolProvider={{ market_signals: async () => ({ dnsVerified: true }) }}
        />,
      );
    });

    expect(container.textContent).toContain("29$/mo");
    await act(async () => root.unmount());
  });
});

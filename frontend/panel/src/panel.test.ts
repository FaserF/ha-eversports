import { describe, expect, it } from "vitest";
import { resolveInitialPanelRoute } from "@faserf/ha-ui";
import { buildEversportsSummary } from "./views/custom-view";

describe("ha-eversports", () => {
  it("resolves initial panel route", () => {
    expect(resolveInitialPanelRoute({ startTab: "overview" }, "")).toEqual({
      tab: "overview",
      sysTab: "config",
    });
  });

  it("summarizes open slots and next available court", () => {
    const summary = buildEversportsSummary(
      {
        states: {
          "binary_sensor.eversports_slots_available": {
            entity_id: "binary_sensor.eversports_slots_available",
            state: "on",
          },
          "sensor.eversports_next_available": {
            entity_id: "sensor.eversports_next_available",
            state: "2026-12-25 18:00",
          },
        },
      } as never,
      { loading: false, error: "", entities: [], devices: {}, query: "", platformFilter: "all", expandedEntityIds: {} },
    );
    expect(summary.openSlots).toBe(1);
    expect(summary.nextAvailable).toBe("2026-12-25 18:00");
  });
});

import { html, type TemplateResult } from "lit";
import {
  type AutoOverviewState,
  fmtNumber,
  fmtRelative,
  fmtValue,
  type HaRepoMeta,
  type OverviewHassApi,
  renderAsyncView,
  renderStandardPanel,
  type StandardPanelDiagnosticItem,
  type StandardPanelHealthItem,
  type StandardPanelKpi,
  type StandardPanelOptions,
} from "@faserf/ha-ui";

export type StdSection = NonNullable<StandardPanelOptions["activeSection"]>;

export interface StandardViewCallbacks {
  activeSection: StdSection;
  onSectionChange: (section: StdSection) => void;
  onRefresh: () => void;
}

interface HassEntityState {
  entity_id: string;
  state: string;
  last_updated?: string;
  attributes?: Record<string, unknown>;
}

function getDomainEntities(hass: OverviewHassApi | undefined): HassEntityState[] {
  const states = (hass as { states?: Record<string, HassEntityState> } | undefined)?.states ?? {};
  return Object.values(states).filter((s) => s.entity_id.toLowerCase().includes("eversports"));
}

function mapHealthStatus(state: string): StandardPanelHealthItem["status"] {
  const v = state.toLowerCase();
  if (v === "unavailable" || v === "error") return "err";
  if (v === "unknown") return "unknown";
  return "ok";
}

export function buildEversportsSummary(hass: OverviewHassApi | undefined, overview: AutoOverviewState) {
  const entities = getDomainEntities(hass);
  const openSlots = entities.filter(
    (e) => e.entity_id.startsWith("binary_sensor.") && e.state === "on",
  ).length;
  const nextAvailEntity = entities.find((e) => e.entity_id.includes("next_available"));
  const sortedUpdates = entities
    .map((e) => e.last_updated)
    .filter((t): t is string => Boolean(t))
    .sort();
  const latestUpdate = sortedUpdates[sortedUpdates.length - 1];

  return {
    entities,
    deviceCount: Object.keys(overview.devices ?? {}).length,
    openSlots,
    nextAvailable: nextAvailEntity?.state ?? null,
    latestUpdate,
  };
}

export function renderCustomView(
  meta: HaRepoMeta,
  hass?: OverviewHassApi,
  overview?: AutoOverviewState,
  callbacks?: StandardViewCallbacks,
): TemplateResult {
  const state: AutoOverviewState = overview ?? { loading: false, error: "", entities: [], devices: {}, query: "", platformFilter: "all", expandedEntityIds: {} };
  const activeSection: StdSection = callbacks?.activeSection ?? "status";
  const summary = buildEversportsSummary(hass, state);

  return html`
    <div class="ha-tab-enter std-view-wrap">
      ${renderAsyncView(
        {
          loading: state.loading,
          error: state.error || undefined,
          data: { summary },
          isEmpty: () => false,
          errorHeading: "Unable to load Eversports data",
          retryLabel: "Retry",
        },
        {
          skeletonCount: 4,
          onRetry: () => callbacks?.onRefresh(),
          renderData: ({ summary: s }: { summary: typeof summary }) => {
            const kpis: StandardPanelKpi[] = [
              {
                id: "entities",
                label: "Tracked Entities",
                value: fmtNumber(s.entities.length),
                sub: `${fmtNumber(s.deviceCount)} facility device(s)`,
              },
              {
                id: "slots",
                label: "Open Slot Alerts",
                value: fmtNumber(s.openSlots),
                sub: s.openSlots > 0 ? "Courts currently available" : "No open courts right now",
                tone: s.openSlots > 0 ? "ok" : "neutral",
              },
              {
                id: "next",
                label: "Next Available",
                value: fmtValue(s.nextAvailable),
                sub: "Earliest bookable court",
                tone: "accent",
              },
              {
                id: "updated",
                label: "Last Update",
                value: s.latestUpdate ? fmtRelative(s.latestUpdate) : "—",
                sub: "Cloud polling status",
              },
            ];

            const health: StandardPanelHealthItem[] = s.entities.map((e: HassEntityState) => ({
              id: e.entity_id,
              label: String(e.attributes?.friendly_name ?? e.entity_id),
              status: mapHealthStatus(e.state),
              detail: `${e.entity_id} · ${fmtValue(e.state)}`,
              updatedAt: e.last_updated,
            }));

            const diagnostics: StandardPanelDiagnosticItem[] = [
              { label: "Domain", value: meta.domain },
              { label: "Version", value: meta.version },
              { label: "Entities", value: s.entities.length },
              { label: "Open Slot Alerts", value: s.openSlots },
              { label: "Next Available", value: fmtValue(s.nextAvailable) },
              { label: "Devices", value: s.deviceCount },
              { label: "Last Updated", value: s.latestUpdate ? fmtRelative(s.latestUpdate) : "—" },
            ];

            return renderStandardPanel({
              title: meta.name,
              subtitle: "Court availability tracking, open-slot alerts, and booking calendar health",
              version: meta.version,
              githubRepo: meta.githubRepo || "FaserF/ha-eversports",
              activeSection,
              onSectionChange: callbacks?.onSectionChange,
              onRefresh: callbacks?.onRefresh,
              kpis,
              health,
              diagnostics,
              configContent: html`
                <div class="ha-std-card">
                  <p class="std-config-copy">
                    Configure facility ID, sport type, and polling interval in Home Assistant integration options.
                  </p>
                  <div class="std-config-actions">
                    <a class="std-link-btn" href="/config/integrations/integration/eversports">
                      Open Integration Settings
                    </a>
                  </div>
                </div>
              `,
              aboutContent: html`
                <p class="std-config-copy">
                  Monitors Eversports court availability, exposes calendar events, and alerts when preferred slots open.
                </p>
              `,
            });
          },
        },
      )}
    </div>
  `;
}

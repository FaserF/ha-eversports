"""Config flow and options flow for Eversports integration."""

from __future__ import annotations

import re
from typing import Any

from .config_flow_base import BaseConfigFlow, BaseOptionsFlow
from .config_flow_helpers import (
    build_number_selector,
    build_select_selector,
    build_text_selector,
)
from .const import CONF_COURT_IDS, CONF_FACILITY_ID, CONF_SPORT, DOMAIN

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol  # type: ignore[no-redef]

_URL_WIDGET_RE = re.compile(r"eversports\.[a-z]+/(?:widget/w|s)/([a-zA-Z0-9_-]+)", re.I)


def parse_facility_input(raw: str) -> str:
    """Extract Eversports facility ID/slug from either a pasted URL or plain ID."""
    val = raw.strip()
    if match := _URL_WIDGET_RE.search(val):
        return match.group(1)
    return val.strip("/")


class EversportsConfigFlow(BaseConfigFlow, domain=DOMAIN):  # type: ignore
    """Handle a config flow for Eversports."""

    VERSION = 1

    async def async_step_user(self, user_input: Any = None) -> Any:
        """Handle the initial step (accepts facility ID or full Eversports URL)."""
        errors: dict[str, str] = {}

        if user_input is not None:
            facility_id = parse_facility_input(str(user_input[CONF_FACILITY_ID]))
            sport = str(user_input[CONF_SPORT]).strip().lower()
            court_ids = str(user_input[CONF_COURT_IDS]).strip()
            if not facility_id:
                errors[CONF_FACILITY_ID] = "invalid_url"
            else:
                unique_id = f"{facility_id}_{sport}"
                await self.async_set_unique_id(unique_id)
                self._abort_if_unique_id_configured()
                clean = {
                    CONF_FACILITY_ID: facility_id,
                    CONF_SPORT: sport,
                    CONF_COURT_IDS: court_ids,
                }
                title = f"Eversports {sport.capitalize()} ({facility_id})"
                return await self.async_finish_with_privacy(title=title, data=clean)

        data_schema = vol.Schema(
            {
                vol.Required(CONF_FACILITY_ID): build_text_selector(),
                vol.Required(CONF_SPORT, default="tennis"): build_select_selector(
                    [
                        "tennis",
                        "padel",
                        "badminton",
                        "squash",
                        "basketball",
                        "soccer",
                        "volleyball",
                    ],
                    custom_value=True,
                ),
                vol.Required(CONF_COURT_IDS): build_text_selector(),
            }
        )
        return self.async_show_start_screen(data_schema, errors=errors)

    async def async_step_reconfigure(self, user_input: Any = None) -> Any:
        """Allow reconfiguring facility, sport, or court IDs."""
        entry = self._get_reconfigure_entry()
        if user_input is not None:
            clean = {
                CONF_FACILITY_ID: parse_facility_input(
                    str(user_input[CONF_FACILITY_ID])
                ),
                CONF_SPORT: str(user_input[CONF_SPORT]).strip().lower(),
                CONF_COURT_IDS: str(user_input[CONF_COURT_IDS]).strip(),
            }
            return await self.async_reconfigure_entry(clean)
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_FACILITY_ID, default=entry.data.get(CONF_FACILITY_ID, "")
                ): build_text_selector(),
                vol.Required(
                    CONF_SPORT, default=entry.data.get(CONF_SPORT, "tennis")
                ): build_select_selector(
                    [
                        "tennis",
                        "padel",
                        "badminton",
                        "squash",
                        "basketball",
                        "soccer",
                        "volleyball",
                    ],
                    custom_value=True,
                ),
                vol.Required(
                    CONF_COURT_IDS, default=entry.data.get(CONF_COURT_IDS, "")
                ): build_text_selector(),
            }
        )
        return self.async_show_form(step_id="reconfigure", data_schema=schema)

    @staticmethod
    def async_get_options_flow(config_entry: Any) -> BaseOptionsFlow:
        """Return options flow for Eversports."""
        return EversportsOptionsFlow()


class EversportsOptionsFlow(BaseOptionsFlow):
    """Options flow for Eversports."""

    async def async_step_init(self, user_input: Any = None) -> Any:
        """Configure monitored courts and polling interval."""
        if user_input is not None:
            return self.async_save_options(user_input)
        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_COURT_IDS, default=str(self.get_option(CONF_COURT_IDS, ""))
                ): build_text_selector(),
                vol.Optional(
                    "scan_interval", default=int(self.get_option("scan_interval", 15))
                ): build_number_selector(5, 120, step=5, unit="min"),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)

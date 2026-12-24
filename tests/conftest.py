"""Fixtures for Eversports tests."""

from unittest.mock import AsyncMock, patch

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(hass):
    """Enable custom integrations in Home Assistant."""
    hass.data.pop("custom_components", None)
    yield


@pytest.fixture
def mock_setup_entry():
    """Mock setting up a config entry."""
    with patch(
        "custom_components.eversports.async_setup_entry", return_value=True
    ) as mock_setup:
        yield mock_setup


@pytest.fixture(autouse=True)
def stub_panel_custom_dependency(hass):
    """Mark frontend/panel_custom as loaded in headless unit tests."""
    hass.config.components.add("frontend")
    hass.config.components.add("panel_custom")
    yield


@pytest.fixture(autouse=True)
def mock_self_update_fetch():
    """Prevent the self-update entity from fetching GitHub releases in unit tests."""
    with patch(
        "custom_components.eversports.self_update_base.async_fetch_github_release",
        new_callable=AsyncMock,
        return_value=None,
    ):
        yield

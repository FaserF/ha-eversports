<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=03a9f4&height=200&section=header&text=Eversports%20Court%20Availability&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=Homeassistant%20Integration%20to%20get%20eversports%20sports%20data&descAlignY=68&descSize=18" alt="Eversports Court Availability Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# Eversports Court Availability

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/ha-eversports/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/ha-eversports/actions/workflows/ci.yml)
[![Downloads (Current release)](https://img.shields.io/github/downloads/FaserF/ha-eversports/latest/eversports.zip?label=Downloads%20(Current%20release)&style=flat-square)](https://github.com/FaserF/ha-eversports/releases)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/ha-eversports?style=flat-square)](https://github.com/FaserF/ha-eversports/releases)
[![License](https://img.shields.io/github/license/FaserF/ha-eversports.svg?style=flat-square)](LICENSE)
[![Home Assistant Marketplace (fka HACS)](https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-eversports&category=integration)
[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=eversports)
[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)](https://faserf.github.io/ha-eversports/)
<!-- ha-marketplace:exclude-end -->

Homeassistant Integration to get eversports sports data

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://faserf.github.io/ha-eversports/) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/ha-eversports/issues) |
| [🏠 All HA Projects](https://fabiseitz.de/ha) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:docs-start -->
## 📖 Documentation & Guides

> Browse the interactive documentation UI at **[https://faserf.github.io/ha-eversports/](https://faserf.github.io/ha-eversports/)** — featuring full-text search, dark/light mode, configuration guides, and FAQ.

[🛡️ Security](https://faserf.github.io/ha-eversports/security/)
<!-- readme:docs-end -->

<!-- readme:custom-start -->
[![Downloads (Current release)](https://img.shields.io/github/downloads/FaserF/ha-eversports/latest/eversports.zip?label=Downloads%20(Current%20release)&style=for-the-badge)](https://github.com/FaserF/ha-eversports/releases)
<!-- ha-marketplace:exclude-end -->

Track court availability from **Eversports** directly in Home Assistant.

---

## ❤️ Support This Project

> I maintain this integration in my **free time alongside my regular job** — bug hunting, new features, and testing on real hardware. Test devices cost money, and every donation helps me stay independent and free up more time for open-source work.
>
> Donations are completely voluntary — but the more support I receive, the less I depend on other income sources and the more time I can realistically invest into these GitHub projects. 💪

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;

</div>

---

## 🔌 Recommended Hardware & Ecosystem Links

| Device / Service | Integration Use Case | Link |
| :--- | :--- | :--- |
| **Trade Republic (Zinsen & kostenlose ETF-Sparpläne)** | Kompatibel mit Home Assistant Depot- & Cashflow-Sensoren | [Offizielle Geräte-Seite →](https://fabiseitz.de/go/tr) |
| **Finanzfluss Copilot Dashboard** | Automatische Konto-, Depot- & Freistellungsauftrag-Synchronisation | [Offizielle Geräte-Seite →](https://fabiseitz.de/go/finanzfluss) |

---

## Features ✨

- **Availability Monitoring**: Check free slots for specific sports and facilities.
- **Detailed Attributes**: Get next slot time, available count, and more.
- **Calendar Integration**: View all available slots directly in your calendar.
- **Binary Sensor**: Simple "Yes/No" sensor for available slots.
- **Health Checks**: Automatic Home Assistant Repair notification if data cannot be fetched for 24 hours (e.g., due to API or website changes).
- **Easy Configuration**: Simple setup via the Home Assistant UI.

<!-- ha-marketplace:exclude-start -->
## Installation 🛠️

### Using Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace (fka HACS)** in your Home Assistant instance.
2. Click the three dots in the top right corner and select **Custom repositories**.
3. Add `https://github.com/FaserF/ha-eversports` with category **Integration**.
4. Search for **Eversports** and click **Download**.
5. Restart Home Assistant.

### Manual Installation

1. Download the latest [Release](https://github.com/FaserF/ha-eversports/releases/latest).
2. Extract the ZIP file.
3. Copy the `custom_components/eversports` folder to your `<config_dir>/custom_components/` directory.
4. Restart Home Assistant.
<!-- ha-marketplace:exclude-end -->

## Configuration ⚙️

1. Go to **Settings** -> **Devices & Services**.
2. Click **Add Integration**.
3. Search for **Eversports**.
4. Follow the configuration steps providing your Facility ID, Sport, and Court IDs.

### Finding Required IDs

1. Visit the booking page of your facility on Eversports.
2. Open your browser's Developer Tools (F12) and go to the **Network** tab.
3. Refresh the page and look for a request starting with `https://www.eversports.de/widget/api/slot?`.
4. The URL contains the `facilityId`, `sport`, and `courts[]` parameters you need.

## Automation Examples 🤖

Here are some examples of how you can use the Eversports sensors in your Home Assistant automations.

<details>
<summary><b>1. Persistent Notification when a slot becomes available</b></summary>

This automation sends a notification to the Home Assistant frontend whenever a new slot is found.

```yaml
alias: "Eversports: Notify available slot"
trigger:
  - platform: state
    entity_id: sensor.eversports_squash_next_available
condition:
  - condition: not
    conditions:
      - condition: state
        entity_id: sensor.eversports_squash_next_available
        state: "Keine freien Slots"
action:
  - service: notify.persistent_notification
    data:
      title: "Squash Slot Available! 🎾"
      message: >
        A slot is available at {{ states('sensor.eversports_squash_next_available') }}.
        Total free slots today: {{ state_attr('sensor.eversports_squash_next_available', 'available_slots_count') }}
```

</details>

<details>
<summary><b>2. Mobile Notification (App/Telegram) with details</b></summary>

Get a push notification on your phone with the exact time and a list of all available slots.

```yaml
alias: "Eversports: Mobile Alert"
trigger:
  - platform: state
    entity_id: sensor.eversports_squash_next_available
condition:
  - condition: not
    conditions:
      - condition: state
        entity_id: sensor.eversports_squash_next_available
        state: "Keine freien Slots"
action:
  - service: notify.mobile_app_your_phone
    data:
      title: "Eversports Squash"
      message: >
        Next free slot: {{ states('sensor.eversports_squash_next_available') }}
        All times: {{ state_attr('sensor.eversports_squash_next_available', 'available_slots_list') | join(', ') }}
      data:
        clickAction: "https://www.eversports.de/s/{{ state_attr('sensor.eversports_squash_next_available', 'facility_id') }}"
```

</details>

<details>
<summary><b>3. Custom Markdown Card for Dashboard</b></summary>

Use this template in a manual **Markdown Card** to get a beautiful overview of available times.

```text
### Eversports Squash 🎾
{% set state = states('sensor.eversports_squash_next_available') %}
{% if state != 'Keine freien Slots' %}
**Next Slot:** {{ state }}
**Free today:** {{ state_attr('sensor.eversports_squash_next_available', 'available_slots_count') }}

**Available Times:**
{% for time in state_attr('sensor.eversports_squash_next_available', 'available_slots_list') %}
- {{ time }}
{% endfor %}

[Book now](https://www.eversports.de/s/{{ state_attr('sensor.eversports_squash_next_available', 'facility_id') }})
{% else %}
*Currently no slots available for today.*
{% endif %}
```

</details>

<details>
<summary><b>4. Alert if integration stops working (24h failure)</b></summary>

Since we implemented a repair issue, you can also monitor the "last update" attribute to get an early warning.

```yaml
alias: "Eversports: API Failure Alert"
trigger:
  - platform: template
    value_template: >
      {{ (now() - as_datetime(state_attr('sensor.eversports_squash_next_available', 'last_update'))).total_seconds() > 86400 }}
action:
  - service: notify.persistent_notification
    data:
      title: "Eversports Timeout"
      message: "The Eversports integration hasn't updated for 24 hours. Check the Repairs section!"
```

</details>

## Troubleshooting 🔍

If you see a Home Assistant Repair issue, it means the integration hasn't been able to fetch data for 24 hours. This usually happens if Eversports changes their website structure. Please check for updates or [open an issue](https://github.com/FaserF/ha-eversports/issues).

To enable debug logging, add this to your `configuration.yaml`:

```yaml
logger:
  default: info
  logs:
    custom_components.eversports: debug
```

## Support

If you like this integration, feel free to give it a star on GitHub! ⭐
Documentation is mostly based on the community's effort. Contributions are welcome.
<!-- readme:custom-end -->

<!-- readme:install-start -->
<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.
2. Search for **ha-eversports** (or add `https://github.com/FaserF/ha-eversports` as a custom repository).
3. Download the integration and restart Home Assistant.
4. Add the integration via **Settings → Devices & Services → Add Integration** (`eversports`).

> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [https://fabiseitz.de/ha](https://fabiseitz.de/ha)

<!-- ha-marketplace:exclude-end -->
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>

More sponsorship options: [https://fabiseitz.de/sponsor.html](https://fabiseitz.de/sponsor.html)
<!-- readme:support-end -->

<!-- readme:footer-start -->
## 🤖 Autonomous Agent Commands

Interact with `faserf-hermes-agent[bot]` in issues and pull requests:

- `@faserf-hermes-agent review` — Request an on-demand automated code review.
- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.
- `@faserf-hermes-agent help` — Display supported commands and capabilities.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/ha-eversports/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->

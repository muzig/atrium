# Changelog

All notable changes to this project. Versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

## [1.0.0] — 2026-12-17

### Added
- **Atrium Resident Assistant UI**: Complete redesign around a sunlit, fluid 3-column spatial cockpit with **Pocket Bot** (interactive SVG mascot with cursor eye-tracking, blinking, and click feedback), an Apple-inspired WebGL liquid-prism backdrop, a 3D perspective drifting SF-style glass squircle horizon, and frosted glass surfaces (`light` default with `dark` aurora mode and `中 / EN` toggle).
- **Left Wing · Pocket Note (`assistant.json`)**: `scan.py` now loads an optional `assistant.json` alongside `data.json` to surface real personal focus, pending decisions, live tailnet status, and user-captured quick notes.
- **Dual-Mode Command Bar**: Press `/` to jump straight to any service or node; press `Enter` to open the top match, or capture unmatched input (or `>` / `记 ` prefixed text) directly into Pocket Note.
- **Hover-to-Open Adaptive Domain Drawer**: 6 single-row domain pills (`Daily`, `Markets`, `Library`, `Home`, `Systems`, `Nodes`) unfold on hover (click to pin) with zero vertical shift above the command bar, switching automatically from 2-column rich rows to a zero-scroll 3-column compact grid when a domain has more than 10 items.
- **Right Wing · Live Pulse**: Surfaces real live-metric services (e.g. battery progress bar, market recap) alongside 4 one-click quick-launch links, scaling fluidly across ultrawide desktops, laptops, tablets, and mobile.
- **Release channels & Apps & Diagnostics**: Independent `preview` branch channel, sandboxed `apps/<id>/` manifests, and `diagnostics` / `channel` metadata in `data.json`.

### Changed
- **Renamed `tailscale-home` → `atrium` (Atrium)** across repository, container image, deployment workflow (`~/infra` + `~/data` separation), and metadata with no legacy compatibility leftovers.

## [0.5.0] — 2026-10-30

### Added
- Pick how to show the page on a computer, from the menu next to the clock or `?device=`: Auto, Phone (a phone with a bezel) or Dual screen (a Surface Duo: Start on the left, the tapped service opens on the right); remembered per browser
- In Phone and Dual screen, services open inside the device screen; the scanner records services that refuse to be framed (`embed: false`) and those show a launch screen instead
- `start` in `services.json`: pin only the tiles you want to the Start screen (phone and desktop); everything else stays in the A–Z list, now also on desktop behind the → button
- `accent` in `services.json`: the phone tile color

### Changed
- **Desktop and phone look the same:** the Windows Phone 8.1 Start screen everywhere — black, no titles or group names, one accent color. Desktop gets 6 columns, like WP's "show more tiles"
- Phone: all tiles use one accent color like Windows Phone (devices stay grey), and later tiles no longer fill gaps in the device rows
- Letter tiles skip leading punctuation
- `index.html` is served with `no-store`, so Safari always loads the new page
- Filtering by device no longer goes into the address (`?at=`); a reload always returns to the Start screen

### Removed
- `labels` in `services.json`: group names are no longer shown, so there is nothing to translate
- The light theme

## [0.4.0] — 2026-10-30

### Changed
- The UI is English by default instead of following the browser language

### Added
- Live tiles: a `live` block on a service fetches a JSON URL during the scan and shows the values on the tile back
- Language button next to the clock; the choice is remembered per browser
- `labels` in `services.json`: show group names in Chinese when the viewer switches language
- Phone: swipe left on the Start screen for the A–Z list, swipe right (or the new back button) to return; the panel follows your finger
- The overview tile is now a live tile that cycles through online devices, offline devices and service reachability
- Private notes: `.html` files in `notes/` next to `data.json` are listed in a Notes group (or the tag set in `notes_group`) and served at `/notes/`

## [0.3.0] — 2026-10-29

### Added
- Live demo on GitHub Pages, built from `demo/data.json`; demo data is labelled and never shows as stale
- Docker image on GHCR for every release: `ghcr.io/muzig/tailscale-home` (amd64 + arm64)
- GitHub CI: scanner smoke test with a fake `tailscale` CLI, JSON and page-script checks, image build
- Issue and PR templates, Code of Conduct, Dependabot for Actions and the nginx base image

### Changed
- The Noto Sans font ships with the page; it no longer loads from Google Fonts, so the page makes no requests outside your tailnet

## [0.2.0] — 2026-10-29

### Added
- Phone layout styled after the Windows Phone 8.1 Start screen: black background, one continuous 4-column tile grid, status bar with signal bars for devices online, turnstile entrance, and an A–Z list of all services behind the → button

## [0.1.0] — 2026-10-29

First public release.

- Start page listing every tailnet device and self-hosted service (from `tailscale serve`, optional port probing and `services.json`)
- Reachability checked by the scanner, keyboard navigation, most-used services first
- English and Chinese UI
- Push-to-deploy with Gitea Actions on macOS; Docker Compose + systemd timer on Linux

[0.5.0]: https://github.com/muzig/atrium/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/muzig/atrium/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/muzig/atrium/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/muzig/atrium/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/muzig/atrium/releases/tag/v0.1.0

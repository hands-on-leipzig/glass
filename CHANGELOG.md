# Changelog

## Unreleased

Austragungsort-Karte: der Pin kommt aus FLOWs `/geocode` statt aus einer Nominatim-Suche im Browser (`geocodeUrl` an `VenuesCatalog` bzw. `VenueDetailMap`; ohne URL bleibt die gespeicherte PLZ-Mitte). FLOW prüft, dass der Treffer die gesuchte PLZ trägt, so landet „Gebäude C-18, 24149 Kiel“ nicht mehr in Elsfleth. Neu an der Karte: ⋮-Menü (Google/Apple Maps, OpenStreetMap, Koordinaten oder Adresse kopieren, Teilen; `mapMenu`, Slot `menu` für eigene Einträge) und ein Adress-Popup am Pin (`mapPopup`, aus). Die Karte braucht kein `vue-i18n` mehr und ist einzeln importierbar: `@hands-on/glass/venues/map`.

Austragungsorte-Liste: das Land steht als eigene Spalte zwischen Datum und Name (`showCountry`), statt hinten bei der Teamzahl. Die Quali-Plätze stehen nicht mehr in der Zeile, sondern im Detail bei den Kontaktdaten (`VenueDetailModal`, neuer Text `venues.detailQualification`).

Round back control, the JOIN venues arrow: `.glass-back` and `@hands-on/glass/back` (`GlassBack`). Icon only; the destination is the `label` (tooltip and screen reader). Text buttons stay `glass-btn-text` when the word belongs on the button.

Mobile „Mehr“ sheet scrolls inside its own body. Pull-down to close only starts when that body is already at the top, so a long menu can be scrolled.

Content patterns move from FLOW into Glass, unchanged look. New story page **Elemente** shows them next to page tabs, fields and brand text.

- `button.glass-list__item` ist eine ganze Listenzeile als Schaltfläche; `aria-pressed` markiert die gewählte Zeile
- App-Start: `.glass-hero` für den großen Jetzt-Block, `.glass-tile-grid` für Kacheln, `.glass-day-stack` für den Abstand dazwischen
- `styles/content.css` (`@hands-on/glass/styles/content.css`): `.glass-card` (+ `__title`, `__heading`), `.glass-stack-card`, `.glass-surface(-lg)`, `.glass-chip`, `.glass-row-item`, `.glass-list`, `.glass-table-row--*`, `.glass-settings-*`, `.glass-panel-header`, `.glass-alert-warning` / `-error`, `.glass-scrim`, `.glass-modal(-lg, -header, -footer)`, `.glass-dropdown`, `.glass-program-pill`, `.glass-dropzone`
- Not in `styles.css`: import it before the app's own CSS so app rules keep winning at the same specificity
- `.glass-filter-chip` (from FLOW's Helfer:innen filters): toggle a filter or pick one option; `--active`, `__logo`, `__icon`, `__label`, `__count`, `__dot`
- `.glass-sidebar__item--disabled` like `:disabled`, slightly greyed
- Page tab labels keep the tab's weight (base.css had reset the inner `<span>` to normal)
- `PageTabs` tab `dot` / `dotTitle`: red attention dot after the label; `count`: small number badge (hidden at 0)
- `PageTabs` sits centered above the content it switches (`margin: 0 auto`); `fill` still spans the width. Tab `iconSrc`: image logo instead of a Bootstrap icon
- **Breaking:** CSS-only `.glass-tabs` / `.glass-tab` are gone; use `PageTabs` (the lens needs it)

Page tabs look like the SCORE results switch and the mobile tab bar: a liquid-glass capsule, the selected tab under a lens that springs across the bar, its label in the accent. Folder-style tabs with the orange baseline are gone.

- `PageTabs` and `.glass-page-tabs` / `.glass-page-tab` keep their class names and props
- `PageTabs` `fill`: full width with equal tabs (`.glass-page-tabs--fill`); without it the bar sizes to its tabs, centered, and scrolls sideways when it does not fit
- `.glass-page-tabs--attached` only adds spacing; `.glass-page-panel` is a standalone card with all four borders

Value switch from FLOW moves into Glass, unchanged look.

- `styles/segment.css` (also in `styles.css`): `.glass-segment` with `.glass-segment__btn` and `.glass-segment__btn--active`, for picking a value like Ja / Nein / ?
- Tabs stay `PageTabs`; use the segment only for values

Venues show how many teams advance and where to.

- `venueFilters.js` `venueQualificationLabel(venue, t, locale)` from `qualiSpots` and `qualifiesTo` (`{ id, name, nameEn }`); apps need `venues.qualiSpotsTo`, `venues.qualiSpots`, `venues.qualifiesTo` (plural forms)
- `VenueEventRow` meta and `VenueDetailModal` show the label

Mobile tab bar (`#mobile-tabs`) is a floating liquid-glass capsule. The selected tab is a lens that springs across the bar. Same bar on every app that fills the slot; phones only. From tablet width the bar stays centered and no wider than 24rem.

Brand spelling: *FIRST* (italic, all caps) LEGO League.

- `@hands-on/glass/brand-text` (`BrandText`): renders `text` with every "first lego league" (any casing) as `<i>FIRST</i> LEGO League`
- `@hands-on/glass/brand`: `splitFllBrand(text)` segments, `normalizeFllBrand(text)` for plain attributes (alt, title)

Venue pages with their own sticky bar (JOIN: event-type switch with back button).

- `PublicEventFrame` `bar` (default `true`): `false` hides the built-in back/title bar
- `VenuesCatalog`: search bar and column-header row stick below `--venues-sticky-top` (default `0px`) instead of the very top

Venue catalog keeps its state and rows open in a new tab. Search box. Sortable "Datum" / "Name" column headers replace the grouping-mode buttons.

- `VenuesCatalog` `stateKey`: filters, sort and scroll position survive leaving and returning (sessionStorage)
- `VenuesCatalog` `eventHref(venue)` → `VenueEventRow` `href`: rows render as links (Cmd/Ctrl/middle click opens a new tab; plain click still emits `select`)
- Search box (name / English name / address / zip, accent-insensitive) filters on top of the map filters (`venueFilters.js` `venueMatchesSearch`)
- **List redesign:** the country/program/A–Z grouping buttons are gone — country/program stay map-legend filters only. The list is now flat with a sticky "Datum" / "Name" column-header row above it; clicking a header sorts by it (click again to reverse). Subtle, non-collapsible month dividers (date sort) or A–Z letter dividers (name sort, `venueNameGroupKey`) give orientation without a second click target
- Both column headers always show a sort arrow — the active one points with the current direction (▲/▼), the inactive one shows a neutral "sortable" chevron, so the row never resizes when switching columns
- Default sort is now "Name" (A–Z); `compareVenues(..., sortBy)`: date sort → date → name → program; name sort → name → date → program. Program (Future → Explore → Challenge) is always the *last* tie-break, so same place / same day stays grouped together instead of being torn apart by program
- `VenueEventRow`: reworked as a real 4-column grid (date | name | meta | chip) instead of a stacked flex layout — name gets the full flexible width (no more forced truncation), country/capacity get their own right-aligned column, and the program chip lands flush on the row's right edge automatically (no dotted leader line needed, that was a detour). Collapses back to a stacked date-sidebar layout under 720px
- Date block gains a weekday abbreviation above the day number (Öbb-style: "Sa" / "28" / "Nov"); `formatVenueDayParts` now returns `{ weekday, day, month }`
- Search box is sticky too now, docking above the "Datum"/"Name" column-header row (which measures the search bar's height via `ResizeObserver` and offsets its own `top` accordingly, so two independent `top: 0` sticky elements don't just overlap). Both sticky bars switched from the translucent `--liquid-tile-bg` to the opaque `--liquid-tile-bg-strong` (same treatment the app shell already uses for its own sticky header/footer) — the frosted version let rows scrolling underneath show through oddly

## 1.12.0 — 2026-09-20

Handshake-only entry for FLOW.

- `@hands-on/glass/venues/sso` exports `publicEventSso.js` without the catalog / `PublicEventFrame` barrel (no `vue-i18n` or Leaflet)
- JOIN and HERO keep `@hands-on/glass/venues`

## 1.11.0 — 2026-09-18

SSO handshake for in-shell public event pages.

- `PublicEventFrame` accepts `ssoToken` (string or getter) and `ssoReady`; it posts the Keycloak token into the FLOW iframe so Dateneingabe can skip OTP
- `publicEventSso` helpers (`emailFromAccessToken`, request/response messages) shared with FLOW

## 1.10.0 — 2026-09-17

Shared button styles.

- Local stories playground: `npm run dev` → [http://localhost:6006](http://localhost:6006), Buttons at `/stories/buttons.html`

- `.glass-btn-accent` — orange CTA, flat fill, press-in (no scale / no orange glow)
- `.glass-btn-secondary` — default glass button
- `.glass-btn-text` — quiet, no fill
- `.glass-btn-warn` / `.glass-btn-danger` — same CTA geometry as accent (gold / red)
- `.glass-btn--sm` / `.glass-btn--block` modifiers
- `.glass-btn-icon` / `.glass-btn-icon--danger` — borderless icon with press-in
- `.venues-view-btn` moved into shared CSS (hover + press-in; active hover keeps `--color-on-accent`)
- Tokens `--color-warn` / `--color-danger` (+ hover / on)
- Sidebar submenu items (`.glass-sidebar__subitem`) press in like the parent nav keys

## 1.9.1 — 2026-09-16

Main panel corners match the sidebar.

- `.glass-app__panel` uses `overflow: hidden` so `backdrop-filter` follows `border-radius` (scroll on `.glass-app__panel-body`)
- `.glass-app__main` uses the same radius so it does not clip the panel shadow into a square

## 1.9.0 — 2026-09-16

SharePoint folder listing for FLOW / JOIN / HERO (`@hands-on/glass/documents`).

- `DocumentsFolderList`: FLOW-style folder browsing, JOIN file/folder tiles
- `DocumentViewerModal` / `DocumentOpeningOverlay` for in-app PDF and image
- `sharePointHost` helpers (PDF/image/.url detection, file-type icons)
- `VenueEventRow`: extra slot sits outside the row button so chips can be clicked

## 1.8.0 — 2026-09-16

Shared venues catalog (`@hands-on/glass/venues`).

- `VenuesCatalog`: map, country/offer filters, date / place / program views, detail modal
- `PublicEventFrame` + `publicEventPathFromUrl` / `publicEventEmbedSrc` for in-shell public event pages
- Host panel class `.glass-app__panel--embed` (no padding, iframe fills the main column)
- Slots `#event-extra`, `#detail-extra`, `#detail-links` for host apps (JOIN schedule, HERO needs)
- Host apps that import the catalog need `leaflet` and `vue-i18n`

## 1.7.4 — 2026-09-07

Optional extra icon in the sidebar footer bar.

- `SidebarFooter` slot `#extra` sits after identity and settings (same round icon-btn row)
- Slot receives `{ close }` so a click can dismiss open popovers; use `.glass-sidebar-footer__icon-btn` for the control

## 1.7.3 — 2026-08-23

Pinned sidebar nav.

- `AppShell` slot `#nav-pinned` sits above the scrolling `#nav` list so a back item stays visible
- Disabled `.glass-sidebar__item` is visibly muted; `SidebarNavItem` accepts optional `title`

## 1.7.2 — 2026-08-20

Sidebar child icons can be images.

- `SidebarNavItem` children accept `iconSrc` (program logos) in addition to Bootstrap `icon`

## 1.7.1 — 2026-08-13

Mobile bottom sheet polish.

- Swipe down (handle or pull from top of sheet) dismisses the `#mobile-tabs` drawer
- Real sheet handle replaces the CSS `::before` grabber

## 1.7.0 — 2026-08-13

Mobile app chrome (optional).

- `AppShell` slots `#mobile-top`, `#mobile-top-actions`, `#mobile-tabs`
- When `#mobile-tabs` is provided: top bar + bottom tab bar on ≤768px; drawer becomes a bottom sheet
- Without `#mobile-tabs`: legacy floating hamburger (FLOW unchanged)
- Tab button helper class `.glass-app__mobile-tab` (+ `--active` / `--more`)

## 1.6.1 — 2026-08-07

Sidebar submenu accordion.

- Only one expanded-sidebar submenu stays open at a time (`AppShell` provide/inject)
- Opening another parent closes the previous; chevron still toggles the active one

## 1.6.0 — 2026-08-04

Tertiary in-page tabs (nav level 3).

- New `PageTabs` (`@hands-on/glass/page-tabs`) + `styles/page-tabs.css`
- Document-style folder tabs (rounded top, baseline, active tab joins content)
- Legacy `.glass-tabs` / `.glass-tab` restyled to match for FLOW compatibility

## 1.5.0 — 2026-08-04

Collapsible desktop sidebar (icon rail) + submenu support.

- `AppShell`: `collapsed` / `update:collapsed`, desktop collapse toggle, optional `localStorage` persistence
- Collapsed rail: icons only, compact brand + partner logos; footer menus open to the right
- New `SidebarNavItem` (`@hands-on/glass/sidebar-nav-item`): accordion submenus when expanded, hover/focus flyouts when collapsed
- Provide/inject `glassSidebarCollapsed` for consumers

## 1.4.2 — 2026-08-03

Tighter phone content gutters.

- Further reduce `.glass-app__panel` horizontal padding on ≤768 / ≤420
- Native date/time fields keep `min-width: 0` so half-width grids don’t clip values

## 1.4.1 — 2026-08-03

Fix toggle switches squashed into circles on touch devices.

- Coarse-pointer `min-height: var(--touch)` no longer applies to `button[role=switch]` / `role=slider`
- Compact controls can still opt out via `.no-touch-min`

## 1.4.0 — 2026-08-03

Denser mobile app shell for JOIN and FLOW.

- Phone layout goes edge-to-edge (no floating outer frame around the main panel)
- Menu toggle clearance uses safe-area + `--glass-mobile-chrome-top` (fixes notch overlap)
- Tighter panel / sidebar / nav spacing on ≤768px; flatter panel (no side borders/radius/shadow)
- Landscape short viewports reclaim extra vertical chrome
- Form field gaps / horizontal padding tighten on narrow screens

## 1.3.0 — 2026-08-02

Shared form field / input basis for JOIN and FLOW.

- Add `styles/field.css`: `.glass-input` sizes (`sm` / default / `lg`), `.glass-field`, stacks/rows
- Geometry aligned with JOIN wizard inputs (`lg`: ~3rem height, comfortable padding)
- Compact `sm` size for dense tables; moderate corner radius (8–12px), not pills
- Stronger padding inside fields (incl. native date/time)
- `.liquid-surface-control` no longer forces `radius-lg` (was capsule on short fields)
- Add Vue `GlassField` + `GlassInput` wrappers
- Exports: `./field`, `./input`, `./styles/field.css`

## 1.2.1 — 2026-08-01

Fix SidebarFooter popover layout.

- Anchor menus to the full footer bar (not the tiny icon buttons)
- Opaque panel background so sidebar content no longer shows through
- Only the nav scrolls; footer chrome stays overflow-visible for popovers

## 1.2.0 — 2026-08-01

Shared sidebar footer chrome for JOIN and FLOW.

- Add `SidebarFooter` with round identity (person) + settings (gear) icon buttons
- Popover menus with shared item / pref / pill styles
- Slots: `prepend`, `guest`, `identity`, `settings`, `partners`
- Export `./sidebar-footer` and `./styles/sidebar-footer.css`

## 1.1.1 — 2026-08-01

Fix AppShell package exports for Vite consumers.

- Export `./app-shell`, `./components/AppShell`, and `./components/*`
- Keep `./components/AppShell.vue` for compatibility

## 1.1.0 — 2026-08-01

Shared app shell / sidebar chrome for JOIN and FLOW.

- Add `styles/app-shell.css` (layout, sidebar, nav items, partners, mobile drawer)
- Add Vue `components/AppShell.vue` with brand / nav / lower / main slots
- Hybrid look: JOIN logo placement + icon rows, FLOW active accent bar
- Export `./components/AppShell.vue` and `./styles/app-shell.css`

## 1.0.2 — 2026-08-01

Canonical package naming and consumer docs.

- Document package as `@hands-on/glass` everywhere (removed leftover `@hands-on/design`)
- Align `package.json` version with release tags
- Clarify GitHub install (`hands-on-leipzig/glass`) and font copy script paths

## 1.0.1 — 2026-05-28

Package rename.

- Published as `@hands-on/glass` (repo/package formerly referred to as design)

## 1.0.0 — 2026-05-28

Initial release extracted from Join (`node`).

- CSS tokens (`--color-*`, `--orbit-*`, `--liquid-*`)
- Light/dark theme via `html[data-theme]`
- Liquid glass surfaces (`.liquid-surface`, `.liquid-surface-scope`)
- Form select styling (`.select-fancy`, `.form select`, …)
- Theme module with `initTheme`, `setTheme`, `toggleTheme`
- Fonts: Uniform, Poppins
- Legacy migration from Join `node-theme` → `hands-on-theme`

# ET SmartBus — Admin Web

- Project ID: `et-smartbus/admin-web`
- Product: ET SmartBus
- Application: Admin Web
- Frontend framework: **not yet configured** (keep the existing framework if importing code)
- Design-system source: Add reference files to `design-references/`.
- FRS documents: Add relevant requirement files to `FRS/`.
- Mock data: Store local JSON/TS fixtures in `mock-data/`.

## Non-negotiable constraints
- UI/frontend only; no API, backend, database, authentication service, or server integration.
- Do not touch another application's folder.
- Follow supplied screenshots, FRS, and existing components rather than inventing new screens.
- Use local state and local fixtures for interactions.
- Confirm planned file changes and obtain approval before implementation.

## Current components, navigation and tokens
- **Official Visual Resource Pack (SmartBus v04.213.32):** Bundled in `public/sb-assets/` (served at `/sb-assets/...`) and documented in `design-references/SMARTBUS_V04_213_32_RESOURCES.md`.
- Includes local `OpenSans-Regular.ttf`, official icon fonts (`tree.woff2`, `iconbus.ttf`, `bt.woff2`, `icon.woff2`, `title-icon.woff2`, `tti_tooltip.woff2`, registered via `/sb-assets/sb-fonts.css`), all 18 `images/smartbus/*.svg` trip/checkpoint icons, `images/new/*.svg` map/toolbar icons, and `images/Advance_vehicletype/*_NORTH.png` directional vehicle map sprites.
- Always prefer `/sb-assets/` over hand-coded outline SVGs or CSS bus rectangles.

## Notes and decisions
Add approved UI decisions here as the project evolves.

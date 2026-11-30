# SmartBus v04.213.32 Official Visual Resource Pack (ET SmartBus / ESTB Web)

Assigned to **`et-smartbus/admin-web`** under `public/sb-assets/` (served at `/sb-assets/...`).

> **Rule:** Always use these official Uffizio SmartBus v04.213.32 fonts, SVGs, and directional vehicle PNGs instead of hand-coded outline SVGs or CSS rectangles.

---

## 1. Fonts & Icon Fonts (`/sb-assets/fonts/` & `/sb-assets/sb-fonts.css`)

Import `/sb-assets/sb-fonts.css` in your root HTML or stylesheet to register:
- `Open Sans` — `/sb-assets/fonts/OpenSans-Regular.ttf`
- `tree` (Left Navigation Rail icons, `24px`) — `/sb-assets/fonts/tree.woff2`
  - User: `\ea21` · Bell: `\ea03` · Dashboard: `\ea0b` · Tracking: `\ea1e` · Reports: `\ea18` · Settings: `\ea1b` · Home: `\ea0e` · Help: `\ea0d` · Logout: `\ea11`
- `iconbus` (SmartBus compact badges, `13px`) — `/sb-assets/fonts/iconbus.ttf`
- `bt`, `icon`, `title-icon`, `tti_tooltip` — `/sb-assets/fonts/*.woff2`

## 2. Trip & Checkpoint SVGs (`/sb-assets/images/smartbus/`)

| Purpose | File Path |
|---|---|
| Trip Status: Running / In Progress | `/sb-assets/images/smartbus/job_status_inprogress_new.svg` |
| Trip Status: Completed | `/sb-assets/images/smartbus/job_status_completed_new.svg` |
| Trip Status: Partially Completed | `/sb-assets/images/smartbus/job_status_partially_completed_new.svg` |
| Trip Status: Upcoming | `/sb-assets/images/smartbus/job_status_upcoming_new.svg` |
| Trip Type: Pickup / Drop / Header | `/sb-assets/images/smartbus/job_pickup_trip.svg`, `job_drop_trip.svg`, `job_type.svg` |
| Checkpoints: Visited / Partial / Upcoming / Missed / N/A | `job_visited.svg`, `job_partially_visited.svg`, `job_upcoming.svg`, `job_missed.svg`, `job-notapplicable.svg` |
| Students / Employees | `/sb-assets/images/smartbus/job_student.svg` |
| KPI / Fleet Trip Summary | `on_trip.svg`, `off_trip_new.svg`, `no_trip.svg`, `total_trip.svg`, `new_object_list.svg` |

## 3. Map Vehicle Sprites (`/sb-assets/images/Advance_vehicletype/`)

Top-down `NORTH`-oriented PNGs — rotate via CSS `transform: rotate(${angle}deg)` using vehicle heading:
- Pattern: `/sb-assets/images/Advance_vehicletype/${Type}_${State}_NORTH.png`
- `${Type}`: `SchoolBus`, `Bus`, `Minibus`, `Van`, `Default` (plus `Large_SchoolBus_Stopped_NORTH.png`, `CamperVan_Stopped_NORTH.png`)
- `${State}`: `Running`, `Idle`, `Stopped`, `InActive`

## 4. Map Controls, Toolbar & Brand Assets

- **Map controls (`/sb-assets/images/new/`):** `search.svg`, `poi_icon.svg`, `geofence_icon.svg`, `geofence-object-bound.svg`, `globe.svg`, `map_traffic.svg`, `map_address.svg`, `zoom-in.svg`, `zoom-out.svg`, `compare_path_sb_icon.svg`, `filter.svg`, `play.svg`, `today_history.svg`, `temperature.svg`
- **Tracking toolbar (`/sb-assets/images/tracking/new/`):** `refresh-color.svg`, `addexpense.svg`
- **Vehicle drawer & assistant (`/sb-assets/images/`):** `truck_front.png`, `zio_logo_new.svg`, `chatbot_icon_new.svg`, `bell24.png`, `megaphone.png`

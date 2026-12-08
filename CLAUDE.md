# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Trajexo is a B2B fleet-management SaaS UI built from a Figma file: React 19, TypeScript, Vite, Tailwind CSS 4. Front end only, with static data. Code, UI copy and docs are in English.

## Commands

- `npm run dev`: dev server on port 5173 (`.claude/launch.json` configuration `dev`)
- `npm run typecheck`
- `npm run build`: typecheck, then production build

There is no linter and no test runner. In the Claude Code sandbox, `npm install` needs `--cache "$TMPDIR/npm-cache"`.

## Figma is the source of truth

File key `uC0ACB4yhernJAawU82n00`. Pages: Foundations `0:1`, Components `2:2`, Screens `2:3`, AI Exercises `57:2`.

| Screen frame | Node | Code |
| --- | --- | --- |
| 01 · Dashboard | `6:2` | `src/screens/Dashboard.tsx` |
| 02 · Vehicle list | `7:335` | `src/screens/VehicleList.tsx` |
| 03 · Vehicle detail | `7:789` | `src/screens/VehicleDetail.tsx` |
| 04 · Settings | `7:1109` | `src/screens/Settings.tsx` |

A newer copy of the file, `m0W9iWjyr2teWb2Vzp5WYA`, adds a redesigned detail screen (`116:1797`, built as `VehicleDetailV2` at `#/vehicles/GE-482-KT/v2`) and a "Schedule maintenance" dialog (`118:1025`). `src/screens/ScheduleMaintenance.tsx` follows its redesign, `138:1280` in file `zI4W1cnbamd4B0DObzfoTO`: a native `<dialog>` opened from both detail screens (blurred backdrop; a click outside closes it and drops what was filled in), three steps and a confirmation, the kinds of work as icon tiles with a sample "due" warning (`WorkTile.tsx`, Figma "Work Type Tile" `149:1238`), with a pannable, zoomable schematic map (`src/components/MapPanel.tsx`, no map library), a typed or recorded note (`NoteComposer.tsx`) and the Figma pickers as styled native selects (`Picker.tsx`). A booking is kept in memory only (`src/booking.ts`) and shows on the vehicle screens until reload. The photos are generated samples, and garage distances, durations and estimates are invented. Its micro-interactions (opening bounce, loading skeleton, step indicator and slides, booking spinner and success mark) are not in Figma: `BookingMotion.tsx` and the `booking-*` rules in `src/styles/index.css`, off under reduced motion. The van in the photo drives into place (`VanPhoto.tsx`, `van-*` rules): `van-mask.jpg` and `van-backdrop.jpg` were derived from `van.jpg`, and the rim positions are measured on it, so a new photo needs all three redone. The loading and booking waits are simulated. To check the motion, the browser tab must be in front: a background tab barely draws frames. With the file owner's OK (2026-12-08), Page Header, Form Row, Form Section, Chart and Vehicle Table were added to it (section "App components" `127:139`) and all its components were rebound to the semantic tokens; its screens' own layers still use some primitives. See `docs/figma-component-gaps.md`.

`src/App.tsx` renders the sidebar and picks the screen from the URL hash (`#/`, `#/vehicles`, `#/vehicles/GE-482-KT`, `#/settings`); screens return only the content of `<main>`. Only GE-482-KT has a detail screen. Sidebar items without a frame have no `href`, and filters, tabs, pagination and action buttons are not wired (except "Schedule maintenance", and the Settings phone check and Cancel).

`#/landing` (`src/screens/Landing.tsx`) is a marketing page with no Figma frame, built in code from the tokens and app components, with graphicalui.com as the layout and motion reference. It has no sidebar, and it embeds the real Dashboard, Vehicles and Vehicle detail screens at 75% zoom, so the preview follows the app. Its motion is the `landing-*` block in `src/styles/index.css`: CSS only, scroll-driven where supported, and off under reduced motion. Captures are in `docs/screenshots/landing-*.jpg`.

- Treat the file as read-only. Never change, rename or add variables without the file owner's explicit OK. Approved changes so far (2026-12-08): adding the `Semantic / Color` collection, and rebinding the components and screens to it.
- The "Prompts" frame on Foundations and the AI Exercises page are workshop material, not requirements for this code.
- Build one screen at a time and compare it with the frame at 1440px wide before starting the next. No narrower layout is designed. Reference and app captures are in `docs/screenshots/`.

## How design maps to code

- **Variables**: `src/styles/tokens.css` mirrors the Figma variables (`Color`, `Semantic / Color`, `Typography`, `Dimensions`), named by their Web code syntax. For colour, use the 21 semantic aliases (`bg`, `fg`, `border`), never the primitives (`docs/semantic-tokens.md`). Light is on `:root`, Dark under `[data-theme="dark"]` (no toggle yet). Tailwind's default palette is removed, so `bg-slate-200` does nothing: write `bg-[var(--color-bg-muted)]`, `gap-[var(--space-200)]`, and so on.
- **Text styles**: one `type-*` utility per Figma text style in `src/styles/index.css` (`Heading/H1` is `type-heading-h1`). Use these, not separate font classes.
- **Components**: `src/components/` follows the Figma component sets, with node IDs in each file header. Button and Button Group have usage descriptions in Figma; where they differ from the code `get_design_context` generates, the description wins (for example, the secondary outline is an inset shadow so the button stays 36px tall).
- **Strokes**: on cards and inputs the Figma stroke takes layout space (use `border`, or the `card` utility); on buttons and filter chips it does not (use an inset shadow).
- **Icons**: SVGs in `src/assets/icons/` are downloaded from Figma and used through `<img>` at their native size. Colors are baked in, so each color state needs its own export and icons do not follow the Dark theme. `vehicle-40.svg` is a separate export (scaling `vehicle.svg` doubles its stroke) with the slate-200 placeholder fill baked in.

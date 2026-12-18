# All work — 10 am Triage Redesign

Redesign of the **All work** screen for a production studio tracker (`50` jobs across `5` clients in `data/work-items.json` and `data/people-and-clients.json`).

Built with **React**, **Vite**, and **lucide-react** — bundled directly from the JSON files in `data/` with no manual duplication.

## The 3 questions at 10 am

1. **What is late or blocked right now?**
   Answered in under 5 seconds by the **Late** (`10`) and **Blocked** (`4`) summary cards and the top **Needs attention — Late or blocked** group (`13` items), sorted with blocked and oldest overdue items first. Previously, `blocked` used the same amber diamond as `in_progress`, so overdue blockers like `WRD-128` (`4d late`) were buried halfway down the table.
2. **What needs to move today, and who owns it?**
   Answered by the **Due today** (`5`) summary card, the **Due today & urgent** group, and the **Team** sidebar / owner filter wired to `data/people-and-clients.json` (showing full names and roles on hover and in the job drawer).
3. **What is waiting on clients vs. on our team?**
   Answered by the **Waiting on client** (`8`) card (highlighting `3` overdue items waiting on client review), distinct `Client review` blue markers, a dedicated **Waiting on client** group for non-overdue items, and per-client `late` / `blk` flags in the sidebar.

## What changed and why

- **Visual refresh:** Cool blue surfaces with neon-gold accents, animated page/card entrances, glowing focus states, and subtle 3D hover lifts on summary and board cards. Light and dark themes both follow the new palette, while reduced-motion preferences are respected.
- **Removed:**
  - **Dead `Admin` and `Hiring` links** from the sidebar: they had no data in this view and pulled focus from active production jobs.
  - **Separate `ID`, `Brand`, and `Type` table columns** from the main row grid: 9 horizontal columns forced scrolling on laptops and broke phone screens. Those fields remain visible in a compact sub-line (`WRD-128 · Bloom Men · Shoot Prep`) and in the slide-over detail drawer, so no data is lost.
  - **Active priority warnings on `done` items** (such as `WRD-127` and `WRD-134`): finished jobs no longer show bright red `URGENT` tags.
- **Grouped:**
  - **Urgency-first sections** (`Needs attention — Late or blocked`, `Due today & urgent`, `Waiting on client`, `Upcoming`, and `Completed` collapsed by default), with toggles to switch grouping to `Client`, `Status`, or `Flat list`.
  - **Progressive group limit (`25` items)** with a **Show remaining** button so the `5× Load` (`250` jobs) state stays fast and scannable.
- **Moved:**
  - **Overdue and blocked items** from ID order to the top of the screen, with distinct shapes/colors per status and relative due tags (`4d late`, `Today`).
  - **Full job details and owner profiles** (`Riya Menon · Producer`, etc.) into a slide-over detail drawer on click, keeping rows calm at a glance.
  - **Sidebar items (`Shoots`, `Post`, `Deliveries`, Clients, Team)** from static `#` links into live filters over the JSON data.

## Run locally

```bash
npm install
npm run dev
```

Build for production (outputs `dist/`):

```bash
npm run build
npm run preview
```

Use the top controls to switch between **Normal (50)**, **Empty (0)**, and **5× Load (250)** states, **List / Board** views, and **Light / Dark** themes. Press `/` to focus search and `Esc` to close the detail drawer.

## AI tools note

AI tools were used to inspect the starter repo, help with responsiveness, and work as a pair-programmer during the redesign and testing.

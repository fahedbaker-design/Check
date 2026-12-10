# Agents: Check

Read `https://github.com/fahedbaker-design/Studio-core/blob/main/AGENTS.md` first (repo map, how core versions work, handoff log).

- Built app: edit `src/*`, run `python3 src/build.py`. Never hand-edit the root `index.html` / `sw.js`.
- Core version: `CORE` in `src/build.py`. App version: `APP_VER` in `src/p_head.js`.
- Since 2.3.0 the Navigator's courses are the shared tree institution › term › course (`Studio.tree`, core 1.14.0), read from `organize-inbox/marks-index.json` and cached in `localStorage['check-marks-index']`. An assignment belongs to a Marks course by `b.cid`, else its Marks column link, else the same code or name; courses in no term, and terms in no institution, stand at the top level. Institutions and terms have only a name, renamed in Marks; here their rows only fold (no settings button, no menu). The one «إضافة» button (`Studio.addMenu`) follows the panel button `#bNav` (panel-left + course name, shows or hides the Navigator via `Studio.toggleUI`) at the start of the big card's top row; ≡ ends the row (no full-screen button); the Navigator has no title row or fold holds «تكليف · تسليمات». Sections (`courses[].secs`) are a level under the course; choosing one filters the students by the Marks roster `courses[].stu [{sid,name,sec}]` (by university id, then by normalised name). No roster, no section rows.

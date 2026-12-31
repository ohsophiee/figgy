---
name: github-custom-module-ticket
description: >-
  Process a GitHub custom-module submission issue (e.g., "[Module]: <Name>") in the Figgy repo:
  fetch the issue via gh CLI, audit and port the submitted single-file HTML into modules/<id>/
  wired to FiggyBridge and theme.css, register it in modules/index.json, verify in the browser,
  fill in missing issue fields/labels, close the issue, and output a 1-line Conventional Commit message.
---

# GitHub Custom Module Ticket Workflow

Use this skill whenever the user asks to work, implement, port, or close a Figgy GitHub custom-module submission issue (usually matching `.github/ISSUE_TEMPLATE/submit-module.yml` with title `[Module]: <Name>`).

## 1. Read the Issue & Metadata

1. Locate GitHub CLI (`gh`). On Windows, if bare `gh` is not on `PATH`, use `& "C:\Program Files\GitHub CLI\gh.exe"`.
2. Fetch the full issue including comments and metadata:
   ```powershell
   gh issue view <number> --repo ohsophiee/figgy --json number,title,body,state,author,labels,comments
   ```
   (If output is truncated, read the saved output file completely before making changes.)
3. Extract:
   - **Module ID** (lowercase kebab-case, e.g., `pomodoro`).
   - **Short Description** (one-line summary).
   - **Author** (from the `Created by` field if present; otherwise map the GitHub issue author login, e.g., `ohsophiee` -> `sophie`; default to `"sophie"` if unspecified).
   - **Capabilities**: inspect the HTML even if the dropdown is `_No response_`:
     - Audio (`AudioContext`, `<audio>`, Web Audio, `onMute`) -> `Audio (muted by default)` / `"audio": true`.
     - Sleep/visibility (`onSleep`, `document.hidden`, `visibilitychange`, `requestAnimationFrame`) -> `Pause when hidden / Sleepable` / `"pauseWhenHidden": true`.
     - Persistence (`loadState`, `saveState`, `localStorage`) -> `Saves local state` / `"storagePrefix": "fidget.<id>.v1."`.
   - **HTML source**: either inline in a fenced ` ```html ` block or attached as an uploaded `.html` file.
   - **Sizing hints**: check any `<!-- FIGGY_CUSTOM: {...} -->` comment for `title`, `description`, `defaultSize`, `minSize`, `audio`, `pauseWhenHidden`.

## 2. Port the Module Following Root `AGENTS.md`

Before editing multiple files, give the user a short plain-English plan.

1. Create `modules/<id>/toy.json`:
   - `schemaVersion: 1`, `id`, `title`, `author` (default `"sophie"` unless specified otherwise by the custom module/issue), `status: "live"`, `stack: "vanilla"`, `entry: "index.html"`
   - `description`, `controls`, `tags`
   - `defaultSize`, `minSize`
   - `audio`, `pauseWhenHidden`, `storagePrefix: "fidget.<id>.v1."`
2. Create `modules/<id>/index.html`:
   - Link `../../shell/theme.css` and `../../shell/bridge.js` using relative paths only (no root-relative `/...` paths or external CDNs).
   - Remove the `<!-- FIGGY_CUSTOM: ... -->` comment (replaced by `toy.json`).
   - Replace any custom-module `window.Figgy` shim with `window.FiggyBridge.init({ id: CONFIG.moduleId, onInit, onMute, onSleep })`, `bridge.loadState(...)`, `bridge.saveState(...)`, and `bridge.sendBadge(...)`.
   - Group tunable constants into a single `CONFIG` object at the top of the script.
   - Enforce side-monitor invariants:
     - **Silent by default** (unlock audio only on user gesture, suspend when muted).
     - **Sleep/focus-friendly** (stop timers/loops when `sleeping || document.hidden`).
     - **Responsive & frameless** (`100vw × 100vh` / `100dvh`, no outer scrollbars, usable at `minSize`).
     - **Keyboard isolation** (listeners scoped to the module iframe).
     - **Safe DOM updates** (never inject user-typed/imported text via raw `innerHTML`; use `textContent`).
     - **Relative paths & versioned storage** (prefixed with `fidget.<id>.v1.` via `FiggyBridge`).
3. Register `"<id>"` in `modules/index.json` (do not alter existing entries or unrelated `shell/` / sibling modules).
4. If the module is complex or changes architecture/visuals, update its `CONTEXT.md`.

## 3. Verify Locally

1. Validate both `modules/index.json` and `modules/<id>/toy.json` parse as valid JSON:
   ```powershell
   Get-Content modules/index.json | ConvertFrom-Json | Out-Null
   Get-Content modules/<id>/toy.json | ConvertFrom-Json | Out-Null
   ```
2. Check `git status -s` and `git diff modules/index.json` to confirm only intended files changed.
3. Remind the user what to test at `http://127.0.0.1:8000` (Add Module drawer, layout down to `minSize`, controls/shortcuts, mute/sleep behavior, persistence).
4. Output a single 1-line Conventional Commit message in a plain code block (e.g., `feat(<id>): add <Title> module from issue #<number>`).

## 4. Fill Missing Fields, Label & Close (After User Confirms)

Once the user confirms the module works:

1. Ensure the `module-submission` label exists (create it if missing, matching `.github/ISSUE_TEMPLATE/submit-module.yml`).
2. Update the issue body to fill in any blank fields (`Created by`, `Capabilities`, etc.) with best guesses derived from the implemented module, preserving the original HTML and other content intact. Use `--body-file` to avoid shell escaping issues.
3. Add the `module-submission` label to the issue (`gh issue edit <number> --add-label module-submission`).
4. Close the issue as completed with a brief summary comment listing the files added/updated (`modules/<id>/index.html`, `modules/<id>/toy.json`, `modules/index.json`).
5. Confirm via `gh issue view <number> --json state,labels,title` that the issue is `CLOSED` and labeled properly.

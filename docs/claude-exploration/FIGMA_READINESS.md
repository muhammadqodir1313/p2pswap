# Figma readiness for figma-design-refinement

Checked 4 December 2026 using **read-only calls only**. No Figma file, frame, component, variable or comment was created, edited, moved or deleted.

## Connection

| Integration | Status |
| --- | --- |
| **Official Figma MCP** (remote server in this Claude Code session) | **Connected and working** |
| `plugin:design:figma` (design plugin's Figma connector) | **Needs authorization.** It reports that it requires OAuth, which the user can start through `/mcp`. It is not needed, because the official MCP above covers the same files. |
| Figma Desktop MCP (port 3845) | Not checked in this task. The 4 Dec Figma audit found it not listening, and it is supplementary. |

## Account (`whoami`)

| Field | Value |
| --- | --- |
| Plan | ORALIA, tier **student** (Education), role admin |
| Seat | **Full** |
| Code layers, specs | Enabled |

This confirms the Figma project audit's finding that Education status is verified. It supersedes the earlier Starter-plan diagnosis, which had blocked work at the MCP tool-call limit.

## File access

| File | Key | Read result | Pages |
| --- | --- | --- | --- |
| PeerSwap — Product Design V2 (experimental) | `hQIoVYIPSwqrimz9NJIqDT` | **Readable** | `0:1` 00 — Brief & References · `2:29` 01 — Concepts & Golden Screens · `2:30` 02 — Foundations & Founder Review |
| PeerSwap (historical) | `khx9TrLSUaulF7A70LVTeU` | **Readable** | `0:1` 01 — Audit & Existing UI · `7:2` 02 — Premium UI & Comparisons · `7:3` 03 — Design System, Prototypes & Handoff |

The calls used were `whoami`, `create_session` (which records the readiness-check task and does not modify any file) and `get_metadata` without a node ID, which lists top-level pages.

## Capabilities available to the next task

The official MCP exposes:

- **Read tools:** `get_metadata`, `get_design_context`, `get_screenshot`, `get_variable_defs`, `search_design_system`, `get_libraries`, `get_motion_context` and `get_comments`.
- **Write tools:** `use_figma` (Plugin API), `upload_assets`, `create_new_file`, `create_branch`, `generate_diagram` and the Code Connect tools.

Write tools were **not exercised**. Write permission and the earlier "Limited to 1 modes only" restriction on variables (Starter plan) need confirming once refinement is authorized. With an Education Full seat, multiple variable modes and a Dark mode should now be available, but this is unverified.

## Relevant installed skills

- **Figma:** `figma:figma-use` (load before any `use_figma` call), `figma:figma-generate-design`, `figma:figma-generate-library`, `figma:figma-spec`, `figma:figma-use-motion` and `figma:figma-implement-motion`; later, `figma:figma-design-to-code` and `figma:figma-code-connect`.
- **Design quality:** `design:design-critique`, `design:design-system`, `design:accessibility-review`, `design:ux-copy`, `impeccable` and `design-taste-frontend`.
- **Process:** `superpowers:brainstorming` (before creative work) and `superpowers:verification-before-completion`.

## Preconditions before refinement begins

1. **Founder decision.** Choose the art direction to refine; the product-design audit recommends C, Professional Hybrid. The Figma project audit ends at "Stop point: founder review."
2. **Scope.** Confirm the brief's plan: work in V2 only, keep the historical file untouched and create no third file.
3. **Visible V2 defects to address** (from `docs/figma-project-audit`): Direction B dark-icon contrast; mobile preview occlusion; practice-caption and dock clipping; weak busy and hover button states (the loading instance shows an arrow); the preview and chapter-card collision; unfinished original expressive marks; missing checkpoint and verified-mastery specimens; Light-only variables; and no wired prototype.
4. **Output folder.** `docs/figma-design-refinement/` does not exist yet. The next task should create it.

Claude Code **can access** both existing PeerSwap Figma files through the official MCP today, and nothing blocks starting the refinement task once the founder confirms the direction.
